'use server'

import { createClient } from '@/utils/supabase/server'
import OpenAI from 'openai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!,
})

/**
 * Parse label text using AI to extract structured metadata
 */
export async function parseLabelText(labelText: string) {
    if (!labelText || labelText.trim().length === 0) {
        return null
    }

    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: `You are an art museum metadata extractor. Extract structured information from museum labels.
                    
Return ONLY a JSON object with these fields (use null if not found):
{
  "title": "artwork title",
  "artist": "artist name",
  "year": "year or date",
  "medium": "medium/materials",
  "description": "brief description if present"
}

RULES:
- Extract ONLY information explicitly stated in the label
- Do NOT invent or assume information
- Use null for missing fields
- Keep original wording from the label`
                },
                {
                    role: 'user',
                    content: labelText
                }
            ],
            temperature: 0.1,
            response_format: { type: 'json_object' }
        })

        const result = completion.choices[0]?.message?.content
        if (!result) return null

        return JSON.parse(result)
    } catch (error) {
        console.error('Error parsing label text:', error)
        return null
    }
}
