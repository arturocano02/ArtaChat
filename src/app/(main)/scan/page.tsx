'use client'

import { useState, useRef } from 'react'
import { createArtwork } from '@/app/actions_artwork'
import { createClient } from '@/utils/supabase/client'
import { Camera, Image as ImageIcon, ChevronLeft, Sparkles, X, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ScanPage() {
    const router = useRouter()
    const [isUploading, setIsUploading] = useState(false)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [fileToUpload, setFileToUpload] = useState<File | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setFileToUpload(file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const handleUpload = async () => {
        if (!fileToUpload) return

        setIsUploading(true)
        try {
            const supabase = createClient()
            const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}`
            const { data, error } = await supabase.storage
                .from('artworks')
                .upload(filename, fileToUpload)

            if (error) throw error

            await createArtwork({
                museumId: 'AUTOMATIC',
                sessionId: 'AUTOMATIC',
                imagePath: data.path
            })
        } catch (err) {
            console.error('Upload failed', err)
            // Error handling UI could be improved here
            setIsUploading(false)
        }
    }

    // Capture View
    if (previewUrl) {
        return (
            <div className="flex flex-col h-screen bg-black text-white safe-area-top">
                <div className="absolute top-6 left-6 z-20">
                    <button onClick={() => { setPreviewUrl(null); setFileToUpload(null); }} className="p-3 bg-black/50 backdrop-blur-md rounded-full">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 relative">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                </div>

                <div className="p-6 pb-12 bg-black">
                    <button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="btn-primary"
                    >
                        {isUploading ? 'Analyzing...' : (
                            <>
                                <Check size={20} />
                                Confirm Artwork
                            </>
                        )}
                    </button>
                </div>
            </div>
        )
    }

    // Main Selection View
    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAF9] safe-area-top p-6">
            {/* Header */}
            <div className="flex items-center mb-8 pt-4">
                <button onClick={() => router.back()} className="p-2 -ml-2 text-gray-500">
                    <ChevronLeft size={24} />
                </button>
                <h1 className="flex-1 text-center font-bold text-lg text-[#18181B] pr-8">
                    Upload Artwork
                </h1>
            </div>

            {/* Dashed Capture Area */}
            <div className="bg-white rounded-[40px] border-2 border-dashed border-[#FF6A00]/30 aspect-[3/4] flex flex-col items-center justify-center p-8 relative shadow-sm mb-6">
                <div className="w-20 h-20 bg-[#FFF0E6] rounded-full flex items-center justify-center mb-6 text-[#FF6A00]">
                    <Camera size={32} />
                </div>
                <h3 className="text-xl font-bold text-[#18181B] mb-2">Capture Artwork</h3>
                <p className="text-gray-500 text-center text-sm px-6 mb-8">
                    Snap a photo of the artwork or choose an existing one from your gallery.
                </p>

                <div className="w-full space-y-3">
                    {/* Open Camera Button */}
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        ref={cameraInputRef}
                        onChange={handleFileSelect}
                    />
                    <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="btn-primary"
                    >
                        <Camera size={20} />
                        Open Camera
                    </button>

                    {/* Select from Gallery Button */}
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-secondary"
                    >
                        <ImageIcon size={20} />
                        Select from Gallery
                    </button>
                </div>
            </div>

            {/* Label Input Section */}
            <div className="relative">
                <div className="flex justify-between items-center mb-2 px-1">
                    <span className="text-sm font-medium text-[#18181B]">Paste label text (optional)</span>
                    <span className="text-[10px] font-bold bg-[#FFF0E6] text-[#FF6A00] px-2 py-0.5 rounded-full">PRO TIP</span>
                </div>
                <textarea
                    className="w-full bg-white rounded-2xl p-4 text-sm text-[#18181B] border border-gray-100 placeholder-gray-300 resize-none h-32 focus:ring-2 focus:ring-[#FF6A00]/20 focus:outline-none"
                    placeholder="Enter details from the museum plaque here to help AI identify and explain the piece..."
                />
            </div>

            {/* Bottom Create Button (Hidden until photo usually, but shown here for layout completeness per screenshot design) */}
            <div className="mt-6 mb-12">
                <button className="btn-primary opacity-50 cursor-not-allowed">
                    <Sparkles size={18} />
                    Create Artwork Entry
                </button>
                <p className="text-[10px] text-center text-gray-400 mt-4 px-4 leading-relaxed">
                    By uploading, you allow our AI to analyze the image to provide historical context and artistic insights.
                </p>
            </div>
        </div>
    )
}
