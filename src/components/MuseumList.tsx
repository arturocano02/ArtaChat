'use client'

import { useState } from 'react'
import { createMuseumSession } from '@/app/actions' // Server Action
import { MapPin, X, ArrowRight, Building2, Calendar } from 'lucide-react'

// Placeholder image map for known museums
const MUSEUM_IMAGES: Record<string, string> = {
    'British Museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/British_Museum_from_NE_2.JPG/640px-British_Museum_from_NE_2.JPG',
    'National Gallery': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/National_Gallery_London_taken_by_Justin_Kiernan.jpg/640px-National_Gallery_London_taken_by_Justin_Kiernan.jpg',
    'Tate Modern': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Tate_Modern_2001_1.jpg/640px-Tate_Modern_2001_1.jpg',
    'Victoria & Albert Museum': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Victoria_and_Albert_Museum_Garden.jpg/640px-Victoria_and_Albert_Museum_Garden.jpg'
}

// Mock "Opened" dates since they are not in the DB
const MUSEUM_OPENED_YEARS: Record<string, string> = {
    'British Museum': '1753',
    'National Gallery': '1824',
    'Tate Modern': '2000',
    'Victoria & Albert Museum': '1852',
    'Natural History Museum': '1881'
}

interface Museum {
    id: string
    name: string
    city: string
    country: string
    description: string
    // add other fields if needed
}

export default function MuseumList({ museums }: { museums: Museum[] }) {
    const [selectedMuseum, setSelectedMuseum] = useState<Museum | null>(null)
    const [isStarting, setIsStarting] = useState(false)

    const handleSelect = (museum: Museum) => {
        setSelectedMuseum(museum)
    }

    const handleStartVisit = async () => {
        if (!selectedMuseum) return
        setIsStarting(true)
        try {
            await createMuseumSession(selectedMuseum.id)
            // Redirect handles automatically in server action
        } catch (error) {
            console.error(error)
            setIsStarting(false)
        }
    }

    return (
        <>
            <div className="flex-1 px-6 pb-32 space-y-4 overflow-y-auto">
                {museums.map((museum) => (
                    <button
                        key={museum.id}
                        onClick={() => handleSelect(museum)}
                        className="bg-white px-6 py-5 rounded-[32px] w-full text-left shadow-sm border border-[#E4E4E7] flex items-center justify-between active:scale-[0.98] transition-transform hover:shadow-md"
                    >
                        <div className="flex-1 pr-4">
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
                                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                                    <Building2 size={24} />
                                </div>
                            )}
                        </div>
                    </button>
                ))}
            </div>

            {/* Existing "Add new museum" button is in the parent page for now, or could be moved here */}

            {/* Museum Details Modal/Sheet */}
            {selectedMuseum && (
                <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setSelectedMuseum(null)}
                    />

                    {/* Modal Content */}
                    <div className="relative bg-[#FAFAF9] w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] overflow-hidden max-h-[90vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300">

                        {/* Hero Image */}
                        <div className="w-full h-64 relative bg-gray-200">
                            {MUSEUM_IMAGES[selectedMuseum.name] ? (
                                <img
                                    src={MUSEUM_IMAGES[selectedMuseum.name]}
                                    alt={selectedMuseum.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                                    <Building2 size={64} />
                                </div>
                            )}
                            <button
                                onClick={() => setSelectedMuseum(null)}
                                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors backdrop-blur-md"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-8 pb-10 overflow-y-auto">
                            <h2 className="text-3xl font-bold text-[#18181B] mb-2">{selectedMuseum.name}</h2>

                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
                                <div className="flex items-center">
                                    <MapPin size={16} className="mr-1.5 text-[#FF6A00]" />
                                    {selectedMuseum.city}
                                </div>
                                <div className="flex items-center">
                                    <Calendar size={16} className="mr-1.5 text-[#FF6A00]" />
                                    Opened {MUSEUM_OPENED_YEARS[selectedMuseum.name] || 'Unknown'}
                                </div>
                            </div>

                            <div className="prose prose-sm prose-stone mb-8">
                                <p className="text-gray-600 leading-relaxed text-[15px]">
                                    {selectedMuseum.description || "A fascinating museum with a rich collection of art and history waiting to be explored."}
                                </p>
                            </div>

                            <button
                                onClick={handleStartVisit}
                                disabled={isStarting}
                                className="btn-primary w-full shadow-lg shadow-[#FF6A00]/20 py-4 text-lg"
                            >
                                {isStarting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Starting Session...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        Start Visit
                                        <ArrowRight size={20} className="opacity-80" />
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
