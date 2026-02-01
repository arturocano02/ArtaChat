import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { z } from 'zod'

const ParamsSchema = z.object({
    code: z.string().min(1),
    next: z.string().startsWith('/').optional().default('/') // Ensure local redirect only
})

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const next = searchParams.get('next') ?? '/'

    // 1. Input Validation
    const parsed = ParamsSchema.safeParse({ code, next })

    if (!parsed.success) {
        return NextResponse.redirect(`${origin}/auth/auth-code-error`)
    }

    const safeNext = parsed.data.next

    if (code) {
        const supabase = await createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
            const forwardedHost = request.headers.get('x-forwarded-host')
            const isLocalEnv = process.env.NODE_ENV === 'development'

            const targetOrigin = (isLocalEnv || !forwardedHost) ? origin : `https://${forwardedHost}`
            return NextResponse.redirect(`${targetOrigin}${safeNext}`)
        }
    }

    return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
