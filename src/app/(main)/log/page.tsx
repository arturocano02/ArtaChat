import { getActiveSession, getSessionArtworks } from '@/app/actions'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Camera, Clock } from 'lucide-react'

export default async function LogPage() {
    const session = await getActiveSession()

    if (!session) {
        redirect('/museum/select')
    }

    const artworks = await getSessionArtworks(session.id)

    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAF9] safe-area-top pb-24">
            <header className="px-6 pt-6 pb-4">
                <h1 className="text-3xl font-bold text-primary">{session.museum.name}</h1>
                <p className="text-muted-text">
                    {new Date(session.session_date_local).toLocaleDateString(undefined, {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric'
                    })}
                </p>
            </header>

            <div className="flex-1 px-6">
                {artworks.length === 0 ? (
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-border text-center py-16">
                        <Camera size={48} className="mx-auto mb-4 text-gray-300" />
                        <p className="text-muted-text mb-4">No artworks logged yet.</p>
                        <Link href="/scan" className="inline-flex items-center gap-2 text-primary font-medium hover:underline">
                            Start scanning
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {artworks.map((artwork: any) => (
                            <Link
                                key={artwork.id}
                                href={`/artwork/${artwork.id}`}
                                className="block bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow active:scale-[0.99]"
                            >
                                <div className="flex gap-4 p-4">
                                    {/* Thumbnail */}
                                    <div className="w-24 h-24 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
                                        {artwork.image_url ? (
                                            <img
                                                src={artwork.image_url}
                                                alt={artwork.title || 'Artwork'}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <Camera size={32} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-[#18181B] mb-1 truncate">
                                            {artwork.title || 'Untitled Artwork'}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-2 truncate">
                                            {artwork.artist || 'Unknown Artist'}
                                        </p>
                                        <div className="flex items-center gap-1 text-xs text-gray-400">
                                            <Clock size={12} />
                                            {new Date(artwork.created_at).toLocaleTimeString(undefined, {
                                                hour: 'numeric',
                                                minute: '2-digit'
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
