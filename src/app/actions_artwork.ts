'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { authenticatedAction } from '@/lib/safe-action'

const CreateArtworkSchema = z.object({
    museumId: z.string().uuid(),
    sessionId: z.string().uuid(),
    imagePath: z.string().min(1).regex(/^[\w\-. /]+$/, 'Invalid filename'), // Strict path validation
    labelText: z.string().max(2000).optional() // Reasonable limit for label text
})

import { parseLabelText } from './actions_ai'

export async function createArtwork(data: {
    museumId: string
    sessionId: string
    imagePath: string
    labelText?: string
}) {
    return authenticatedAction(CreateArtworkSchema, async (input, userId) => {
        const supabase = await createClient()
        const { museumId, sessionId, imagePath, labelText } = input

        // Parse label text with AI to extract metadata
        let parsedData = null
        if (labelText) {
            parsedData = await parseLabelText(labelText)
        }

        // Public URL construction (assuming 'artworks' bucket is public)
        const imageUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/artworks/${imagePath}`

        const { data: artwork, error } = await supabase
            .from('artworks')
            .insert({
                museum_id: museumId,
                session_id: sessionId,
                created_by_user_id: userId,
                image_url: imageUrl,
                label_text: labelText,
                title: parsedData?.title || 'Untitled Artwork',
                artist: parsedData?.artist || 'Unknown Artist',
                year: parsedData?.year || null,
                medium: parsedData?.medium || null,
                description: parsedData?.description || null,
            })
            .select()
            .single()

        if (error) {
            throw new Error('Database error') // Hide DB details
        }

        return artwork
    }, data).then((res) => {
        if (res.error) throw new Error(res.error)
        if (res.data) {
            revalidatePath('/log')
            redirect(`/artwork/${res.data.id}`)
        }
    })
}

export async function getArtwork(id: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('artworks')
        .select(`
            *,
            museum:museums(name, city),
            creator:created_by_user_id(full_name)
        `)
        .eq('id', id)
        .single()

    if (error) {
        console.error('Error fetching artwork:', error)
        return null
    }

    return data
}
