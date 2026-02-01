export function checkEnvVars() {
    const required = [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    ]

    // Only check server-side secrets on server
    if (typeof window === 'undefined') {
        // optional for now until we add it
        if (process.env.OPENAI_API_KEY === undefined) {
            // We warn instead of fail for now as user is adding it
            console.warn('WARN: OPENAI_API_KEY is missing')
        }
    }

    const missing = required.filter(key => !process.env[key])

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
    }
}
