'use client'

import { useState } from 'react'
import { ChevronLeft, MoreVertical, X } from 'lucide-react'
import Link from 'next/link'

interface ArtworkHeaderProps {
    artwork: any
}

export default function ArtworkHeader({ artwork }: ArtworkHeaderProps) {
    const [showDetails, setShowDetails] = useState(false)

    return (
        <>
            <div className="bg-white border-b border-gray-100 safe-area-top">
                <div className="px-4 py-3 flex items-center gap-3">
                    <Link href="/log" className="p-2 -ml-2 text-gray-500 hover:text-gray-800 transition-colors">
                        <ChevronLeft size={24} />
                    </Link>

                    {/* Artwork Thumbnail - Click to show details */}
                    <button
                        onClick={() => setShowDetails(true)}
                        className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity"
                    >
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-sm">
                            {artwork.image_url ? (
                                <img
                                    src={artwork.image_url}
                                    alt={artwork.title || 'Artwork'}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gray-200" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                            <h1 className="text-base font-bold text-[#18181B] truncate">
                                {artwork.title || 'Untitled Artwork'}
                            </h1>
                            <p className="text-xs text-gray-500 truncate">
                                {artwork.artist || 'Unknown Artist'}{artwork.year ? `, ${artwork.year}` : ''}
                            </p>
                        </div>
                    </button>

                    <button className="p-2 -mr-2 text-gray-500 hover:text-gray-800 transition-colors">
                        <MoreVertical size={20} />
                    </button>
                </div>
            </div>

            {/* Details Overlay */}
            {showDetails && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center sm:justify-center"
                    onClick={() => setShowDetails(false)}
                >
                    <div
                        className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[80vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close button */}
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[#18181B]">Artwork Details</h2>
                            <button
                                onClick={() => setShowDetails(false)}
                                className="p-2 -mr-2 text-gray-500 hover:text-gray-800 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Artwork Image */}
                        <div className="w-full aspect-[4/3] bg-gray-100 relative">
                            {artwork.image_url ? (
                                <img
                                    src={artwork.image_url}
                                    alt={artwork.title || 'Artwork'}
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    No Image
                                </div>
                            )}
                        </div>

                        {/* Details Content */}
                        <div className="p-6 space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-[#18181B] mb-2">
                                    {artwork.title || 'Untitled Artwork'}
                                </h2>
                                <p className="text-lg text-gray-600">
                                    {artwork.artist || 'Unknown Artist'}
                                </p>
                            </div>

                            {artwork.year && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Year</h3>
                                    <p className="text-base text-[#18181B]">{artwork.year}</p>
                                </div>
                            )}

                            {artwork.medium && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Medium</h3>
                                    <p className="text-base text-[#18181B]">{artwork.medium}</p>
                                </div>
                            )}

                            {artwork.museum && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Museum</h3>
                                    <p className="text-base text-[#18181B]">{artwork.museum.name}</p>
                                    {artwork.museum.city && (
                                        <p className="text-sm text-gray-500">{artwork.museum.city}</p>
                                    )}
                                </div>
                            )}

                            {artwork.label_text && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Label Text</h3>
                                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                            {artwork.label_text}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {artwork.description && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Description</h3>
                                    <p className="text-sm text-gray-700 leading-relaxed">
                                        {artwork.description}
                                    </p>
                                </div>
                            )}

                            <div className="pt-4 border-t border-gray-100">
                                <p className="text-xs text-gray-400">
                                    Added {new Date(artwork.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
