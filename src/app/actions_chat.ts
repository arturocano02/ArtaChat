'use server'

import { createClient } from '@/utils/supabase/server'
import OpenAI from 'openai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!,
})

/**
 * Get or create a chat for an artwork
 */
export async function getOrCreateChat(artworkId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Check if chat already exists
    const { data: existingChat } = await supabase
        .from('chats')
        .select('*')
        .eq('artwork_id', artworkId)
        .eq('user_id', user.id)
        .single()

    if (existingChat) {
        return existingChat
    }

    // Create new chat
    const { data: newChat, error } = await supabase
        .from('chats')
        .insert({
            artwork_id: artworkId,
            user_id: user.id,
        })
        .select()
        .single()

    if (error) throw error
    return newChat
}

/**
 * Get all messages for a chat
 */
export async function getChatMessages(chatId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true })

    if (error) throw error
    return data || []
}

/**
 * Send a message and get AI response
 */
export async function sendMessage(chatId: string, artworkId: string, content: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Get artwork details for context
    const { data: artwork } = await supabase
        .from('artworks')
        .select('*, museum:museums(*)')
        .eq('id', artworkId)
        .single()

    if (!artwork) throw new Error('Artwork not found')

    // Insert user message
    const { data: userMessage, error: userError } = await supabase
        .from('chat_messages')
        .insert({
            chat_id: chatId,
            role: 'user',
            content: content,
        })
        .select()
        .single()

    if (userError) throw userError

    // Build AI prompt following AI_RULES.md grounding hierarchy
    const systemPrompt = buildSystemPrompt(artwork)

    // Get chat history for context
    const messages = await getChatMessages(chatId)
    const conversationHistory = messages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
    }))

    try {
        // Call OpenAI
        const completion = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                ...conversationHistory,
            ],
            temperature: 0.7,
            max_tokens: 500,
        })

        const aiResponse = completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'

        // Insert AI message
        const { data: aiMessage, error: aiError } = await supabase
            .from('chat_messages')
            .insert({
                chat_id: chatId,
                role: 'assistant',
                content: aiResponse,
            })
            .select()
            .single()

        if (aiError) throw aiError

        return {
            userMessage,
            aiMessage,
        }
    } catch (error) {
        console.error('OpenAI error:', error)

        // Insert error message
        const { data: errorMessage } = await supabase
            .from('chat_messages')
            .insert({
                chat_id: chatId,
                role: 'assistant',
                content: 'I apologize, but I encountered an error processing your question. Please try again.',
            })
            .select()
            .single()

        return {
            userMessage,
            aiMessage: errorMessage,
        }
    }
}

/**
 * Build system prompt following AI_RULES.md grounding hierarchy
 */
function buildSystemPrompt(artwork: any): string {
    const parts = [
        'You are an art museum guide helping visitors understand artworks.',
        '',
        'ARTWORK INFORMATION:',
    ]

    // Add available metadata
    if (artwork.title) parts.push(`Title: ${artwork.title}`)
    if (artwork.artist) parts.push(`Artist: ${artwork.artist}`)
    if (artwork.year) parts.push(`Year: ${artwork.year}`)
    if (artwork.medium) parts.push(`Medium: ${artwork.medium}`)
    if (artwork.museum?.name) parts.push(`Museum: ${artwork.museum.name}`)

    // CRITICAL: Label text is the primary source of truth
    if (artwork.label_text) {
        parts.push('')
        parts.push('MUSEUM LABEL TEXT (PRIMARY SOURCE):')
        parts.push(artwork.label_text)
    }

    parts.push('')
    parts.push('GROUNDING RULES (CRITICAL):')
    parts.push('1. Base your answers PRIMARILY on the museum label text above')
    parts.push('2. If the label text does not contain the answer, check the metadata fields')
    parts.push('3. If information is not in the label or metadata, clearly state: "I don\'t have that specific information from the museum label"')
    parts.push('4. NEVER invent artist names, dates, provenance, or historical facts')
    parts.push('5. If using general art history knowledge, ALWAYS preface with: "Based on general art history..." or "Typically in art..."')
    parts.push('6. Be conversational and helpful, but accuracy is paramount')
    parts.push('7. If uncertain, express uncertainty clearly')
    parts.push('')
    parts.push('Remember: It is better to say "I don\'t know" than to provide incorrect information.')

    return parts.join('\n')
}
