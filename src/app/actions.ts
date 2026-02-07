'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { authenticatedAction } from '@/lib/safe-action'

// Schemas
const MuseumQuerySchema = z.string().optional()
const CreateMuseumSessionSchema = z.string().uuid()
const CreateMuseumSchema = z.object({
    name: z.string().min(1).max(100).trim(),
    city: z.string().max(100).trim().optional(),
    country: z.string().max(100).trim().optional(),
})

export async function getMuseums(query?: string) {
    // Input sanitization
    const safeQuery = query ? query.trim().slice(0, 100) : undefined

    const supabase = await createClient()
    let dbQuery = supabase
        .from('museums')
        .select('*')
        .order('name')

    if (safeQuery) {
        dbQuery = dbQuery.ilike('name', `%${safeQuery}%`)
    }

    const { data, error } = await dbQuery
    if (error) {
        console.error('Error fetching museums:', error) // Log full error on server
        return []
    }
    return data
}

export async function createMuseumSession(museumId: string) {
    return authenticatedAction(CreateMuseumSessionSchema, async (id, userId) => {
        const supabase = await createClient()
        const today = new Date().toISOString().split('T')[0]

        const { error } = await supabase
            .from('museum_sessions')
            .insert({
                user_id: userId,
                museum_id: id,
                session_date_local: today
            })
            .select()
            .single()

        if (error && error.code !== '23505') { // Ignore duplicate key
            throw new Error('Failed to create session')
        }
    }, museumId).then((res) => {
        if (res.error) throw new Error(res.error) // For redirect behavior in form action, we might throw or handle differently
        revalidatePath('/log')
        redirect('/scan')
    })
}

export async function getActiveSession() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const today = new Date().toISOString().split('T')[0]

    const { data } = await supabase
        .from('museum_sessions')
        .select(`*, museum:museums(*)`)
        .eq('user_id', user.id)
        .eq('session_date_local', today)
        .single()

    return data
}

export async function createMuseum(formData: FormData) {
    const rawData = {
        name: formData.get('name'),
        city: formData.get('city'),
        country: formData.get('country'),
    }

    // Manually validating here to keep form action signature simple for now
    // In a larger app, we'd use useActionState hook
    const parsed = CreateMuseumSchema.safeParse(rawData)
    if (!parsed.success) {
        console.error('Invalid museum data')
        return // Or return error if using state
    }
    const { name, city, country } = parsed.data

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data: museum, error: museumError } = await supabase
        .from('museums')
        .insert({
            name,
            city,
            country,
            created_by: user.id,
            verified: false
        })
        .select()
        .single()

    if (museumError) {
        console.error('Error creating museum:', museumError)
        throw new Error('Failed to create museum')
    }

    const today = new Date().toISOString().split('T')[0]
    await supabase
        .from('museum_sessions')
        .insert({
            user_id: user.id,
            museum_id: museum.id,
            session_date_local: today
        })

    revalidatePath('/log')
    redirect('/log')
}

export async function getSessionArtworks(sessionId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching session artworks:', error)
        return []
    }

    return data
}
