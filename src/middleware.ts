import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

// Simple in-memory rate limit store (IP -> { count, startTime })
// Note: This resets on server restart/redeploy, which is acceptable for "Minimal Patch/Dev" per constraints.
// For production scale, use Redis (e.g., @upstash/ratelimit).
const rateLimitStore = new Map<string, { count: number; startTime: number }>()

const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const MAX_REQUESTS = 100 // 100 requests per minute per IP

function checkRateLimit(ip: string) {
    const now = Date.now()
    const record = rateLimitStore.get(ip)

    if (!record) {
        rateLimitStore.set(ip, { count: 1, startTime: now })
        return { success: true, remaining: MAX_REQUESTS - 1 }
    }

    if (now - record.startTime > RATE_LIMIT_WINDOW) {
        record.count = 1
        record.startTime = now
        return { success: true, remaining: MAX_REQUESTS - 1 }
    }

    if (record.count >= MAX_REQUESTS) {
        return { success: false, remaining: 0 }
    }

    record.count++
    return { success: true, remaining: MAX_REQUESTS - record.count }
}

export async function middleware(request: NextRequest) {
    // 1. Rate Limiting
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown'
    const { success, remaining } = checkRateLimit(ip)

    if (!success) {
        return new NextResponse(JSON.stringify({ error: 'Too Many Requests' }), {
            status: 429,
            headers: {
                'Content-Type': 'application/json',
                'Retry-After': '60',
            },
        })
    }

    // 2. Supabase Session Update
    const response = await updateSession(request)

    // 3. Security Headers
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://*.supabase.co; connect-src 'self' https://*.supabase.co; frame-ancestors 'none';"
    )
    response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()')

    // Add Rate Limit headers
    response.headers.set('X-RateLimit-Limit', MAX_REQUESTS.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())

    return response
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
