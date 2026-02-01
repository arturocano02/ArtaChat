import { getMuseums, createMuseumSession } from '@/app/actions'
import Link from 'next/link'
import { Search, MapPin, Plus } from 'lucide-react'

// Placeholder image map for known museums (since we don't have real images in DB yet)
// In a real app, this would come from the database
const MUSEUM_IMAGES: Record<string, string> = {
    'British Museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/British_Museum_from_NE_2.JPG/640px-British_Museum_from_NE_2.JPG',
    'National Gallery': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/National_Gallery_London_taken_by_Justin_Kiernan.jpg/640px-National_Gallery_London_taken_by_Justin_Kiernan.jpg',
    'Tate Modern': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Tate_Modern_2001_1.jpg/640px-Tate_Modern_2001_1.jpg',
    'Victoria & Albert Museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Victoria_and_Albert_Museum_Garden.jpg/640px-Victoria_and_Albert_Museum_Garden.jpg'
}

export default async function SelectMuseumPage() {
    const museums = await getMuseums()

    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAF9] safe-area-top">
            {/* Header Section */}
            <div className="px-6 pt-8 pb-4">
                <Link href="/log" className="text-sm font-medium text-gray-500 mb-6 block">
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
            <div className="flex-1 px-6 pb-32 space-y-4 overflow-y-auto">
                {museums.map((museum: any) => (
                    <form key={museum.id} action={createMuseumSession.bind(null, museum.id)}>
                        <button
                            type="submit"
                            className="bg-white px-6 py-5 rounded-[32px] w-full text-left shadow-sm border border-[#E4E4E7] flex items-center justify-between active:scale-[0.98] transition-transform"
                        >
                            <div>
                                <h3 className="text-lg font-bold text-[#18181B] mb-1">{museum.name}</h3>
                                <div className="flex items-center text-gray-500 text-sm">
                                    <MapPin size={14} className="mr-1" />
                                    {museum.city}
                                </div>
                            </div>

                            {/* Museum Thumbnail Circle */}
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-sm">
                                {MUSEUM_IMAGES[museum.name] ? (
                                    <img
                                        src={MUSEUM_IMAGES[museum.name]}
                                        alt={museum.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-200" />
                                )}
                            </div>
                        </button>
                    </form>
                ))}
            </div>

            {/* Floating Action Button / Bottom Access */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#FAFAF9] via-[#FAFAF9] to-transparent z-10 pb-10">
                <Link href="/museum/add" className="btn-primary">
                    <Plus size={20} strokeWidth={3} />
                    Add new museum
                </Link>
                <p className="text-center text-xs text-gray-400 mt-4">
                    Don't see your museum in the list?
                </p>
            </div>
        </div>
    )
}
