import { getMuseums } from '@/app/actions'
import Link from 'next/link'
import { Search, Plus, MapPin } from 'lucide-react'
import MuseumList from '@/components/MuseumList'

export default async function SelectMuseumPage() {
    const museums = await getMuseums()

    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAF9] safe-area-top relative">
            {/* Header Section */}
            <div className="px-6 pt-8 pb-4">
                <Link href="/log" className="text-sm font-medium text-gray-500 mb-6 block hover:text-[#18181B] transition-colors">
                    &lt; Back
                </Link>
                <h1 className="text-3xl font-bold text-[#18181B] leading-tight mb-6">
                    Which museum are you visiting today?
                </h1>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search museums..."
                        className="w-full bg-[#F4F4F5] rounded-full py-4 pl-12 pr-4 text-[16px] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]/20 transition-all"
                    />
                </div>
            </div>

            {/* Museum List */}
            <MuseumList museums={museums} />

            {/* Floating Action Button / Bottom Access */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#FAFAF9] via-[#FAFAF9] to-transparent z-0 pb-10 safe-area-bottom pointer-events-none flex flex-col items-center">
                <div className="pointer-events-auto">
                    <Link href="/museum/add" className="btn-primary px-6 shadow-lg shadow-[#FF6A00]/20 flex items-center gap-2">
                        <Plus size={20} strokeWidth={3} />
                        Add new museum
                    </Link>
                    <p className="text-center text-xs text-gray-400 mt-4">
                        Don't see your museum in the list?
                    </p>
                </div>
            </div>
        </div>
    )
}
