'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Camera, User } from 'lucide-react'

export function BottomNav() {
    const pathname = usePathname()

    const isActive = (path: string) => pathname?.startsWith(path)

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border pb-safe-area-bottom z-50">
            <div className="flex justify-around items-center h-16">
                <Link
                    href="/log"
                    className={`flex flex-col items-center justify-center w-full h-full transition-colors ${isActive('/log') ? 'text-primary' : 'text-muted-text'
                        }`}
                >
                    <Home size={24} strokeWidth={isActive('/log') ? 2.5 : 2} />
                    <span className="text-[10px] mt-1 font-medium">Log</span>
                </Link>

                <Link
                    href="/scan"
                    className={`flex flex-col items-center justify-center w-full h-full transition-colors ${isActive('/scan') ? 'text-primary' : 'text-muted-text'
                        }`}
                >
                    <Camera size={24} strokeWidth={isActive('/scan') ? 2.5 : 2} />
                    <span className="text-[10px] mt-1 font-medium">Scan</span>
                </Link>

                <Link
                    href="/profile"
                    className={`flex flex-col items-center justify-center w-full h-full transition-colors ${isActive('/profile') ? 'text-primary' : 'text-muted-text'
                        }`}
                >
                    <User size={24} strokeWidth={isActive('/profile') ? 2.5 : 2} />
                    <span className="text-[10px] mt-1 font-medium">Profile</span>
                </Link>
            </div>
        </nav>
    )
}
