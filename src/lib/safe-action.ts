import { z } from 'zod'
import { createClient } from '@/utils/supabase/server'

export type ActionState<T> = {
    data?: T
    error?: string
}

export async function authenticatedAction<Schema extends z.ZodType, ReturnType>(
    schema: Schema,
    action: (data: z.infer<Schema>, userId: string) => Promise<ReturnType>,
    input: z.infer<Schema>
): Promise<ActionState<ReturnType>> {
    try {
        // 1. Input Validation
        const parsed = schema.safeParse(input)
        if (!parsed.success) {
            return { error: 'Invalid input: ' + parsed.error.issues.map((i) => i.message).join(', ') }
        }

        // 2. Authentication
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'Unauthorized' }
        }

        // 3. Execute Action
        const result = await action(parsed.data, user.id)
        return { data: result }

    } catch (e) {
        // 4. Safe Error Handling (No stack traces)
        console.error('Action error:', e)
        return { error: 'An unexpected error occurred.' }
    }
}
