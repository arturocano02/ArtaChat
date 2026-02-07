import { getArtwork } from '@/app/actions_artwork'
import { notFound } from 'next/navigation'
import ArtworkHeader from '@/components/ArtworkHeader'
import ArtworkTabs from '@/components/ArtworkTabs'

export default async function ArtworkPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const artwork = await getArtwork(id)

    if (!artwork) {
        notFound()
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-[#FAFAF9]">
            {/* Header with artwork thumbnail and details overlay */}
            <ArtworkHeader artwork={artwork} />

            {/* Chat and Comments Tabs */}
            <ArtworkTabs artworkId={id} artwork={artwork} />
        </div>
    )
}
