'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Camera, User, MapPin } from 'lucide-react'

export function BottomNav() {
    const pathname = usePathname()

    // Hide on scan page and artwork pages to prevent overlap
    if (pathname === '/scan' || pathname?.startsWith('/artwork/')) {
        return null
    }

    const navItems = [
        { href: '/log', label: 'Journal', icon: BookOpen },
        { href: '/museum/select', label: 'Explore', icon: MapPin },
        { href: '/profile', label: 'Profile', icon: User },
    ]

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-[env(safe-area-inset-bottom)] z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
            <div className="flex justify-around items-center h-20 px-4">
                {navItems.map((item) => {
                    const isActive = pathname?.startsWith(item.href)
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center w-16 h-full transition-all duration-200 ${isActive ? 'text-[#FF6A00]' : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            <span className={`text-[10px] mt-1 font-medium ${isActive ? 'opacity-100' : 'opacity-0 scale-90'} transition-all duration-200`}>
                                {item.label}
                            </span>
                        </Link>
                    )
                })}

                {/* Floating Scan Button (Center-ish or separate) */}
                {/* For this design, let's put it floating above or as a central prominent item */}
            </div>

            {/* Floating FAB for Scan - positioned absolutely to break out of the bar */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                <Link href="/scan">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#FF8C00] to-[#FF5500] rounded-full shadow-[0_8px_16px_rgba(255,106,0,0.3)] flex items-center justify-center text-white transform transition-transform active:scale-95 border-4 border-[#FAFAF9]">
                        <Camera size={28} />
                    </div>
                </Link>
            </div>
        </nav>
    )
}
