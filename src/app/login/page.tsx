'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'

export default function LoginPage() {
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handleLogin = async () => {
        setLoading(true)
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${location.origin}/auth/callback`,
            },
        })
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-between p-6 bg-background safe-area-top">
            {/* Top Spacer */}
            <div className="flex-1"></div>

            {/* Content Container */}
            <div className="w-full max-w-sm flex-1 flex flex-col items-center justify-center text-center space-y-12">

                {/* Logo / Branding */}
                <div className="space-y-4">
                    <div className="w-24 h-24 bg-gradient-to-br from-[#FF8C00] to-[#FF5500] rounded-3xl mx-auto shadow-xl flex items-center justify-center transform rotate-3">
                        <span className="text-4xl text-white font-bold">A</span>
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight text-[#18181B]">ArtaChat</h1>
                        <p className="mt-3 text-[#71717A] text-lg">Your AI museum companion.</p>
                    </div>
                </div>

            </div>

            {/* Bottom Actions */}
            <div className="w-full max-w-sm pb-12 space-y-4">
                <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full bg-[#FFFFFF] text-[#18181B] font-semibold py-4 rounded-full shadow-lg border border-gray-100 flex items-center justify-center gap-3 hover:bg-gray-50 active:scale-[0.98] transition-all"
                >
                    {loading ? (
                        <span className="animate-pulse">Connecting...</span>
                    ) : (
                        <>
                            {/* Google Icon SVG */}
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    fill="#4285F4"
                                />
                                <path
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    fill="#34A853"
                                />
                                <path
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                    fill="#FBBC05"
                                />
                                <path
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    fill="#EA4335"
                                />
                            </svg>
                            Continue with Google
                        </>
                    )}
                </button>
                <p className="text-xs text-center text-gray-400">
                    By continuing, you agree to our Terms of Service.
                </p>
            </div>
        </div>
    )
}
