'use client'

import { useState, useRef } from 'react'
import { createArtwork } from '@/app/actions_artwork'
import { createClient } from '@/utils/supabase/client'
import { Camera, Image as ImageIcon, ChevronLeft, Sparkles, X, Check, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

type ScanStep = 'capture' | 'preview' | 'details'

export default function ScanPage() {
    const router = useRouter()
    const [step, setStep] = useState<ScanStep>('capture')
    const [isUploading, setIsUploading] = useState(false)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [fileToUpload, setFileToUpload] = useState<File | null>(null)
    const [description, setDescription] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setFileToUpload(file)
            setPreviewUrl(URL.createObjectURL(file))
            setStep('preview')
        }
    }

    const handleRetake = () => {
        setStep('capture')
        setFileToUpload(null)
        setPreviewUrl(null)
        setDescription('')
    }

    const handleConfirmImage = () => {
        setStep('details')
    }

    const handleUpload = async () => {
        if (!fileToUpload) return

        setIsUploading(true)
        try {
            const supabase = createClient()

            // Get current user and session
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                alert('Please log in to upload artworks')
                setIsUploading(false)
                return
            }

            const today = new Date().toISOString().split('T')[0]
            const { data: session } = await supabase
                .from('museum_sessions')
                .select('id, museum_id')
                .eq('user_id', user.id)
                .eq('session_date_local', today)
                .single()

            if (!session) {
                alert('No active session found. Please select a museum first.')
                router.push('/museum/select')
                return
            }

            const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}`

            // Upload image first
            const { data, error } = await supabase.storage
                .from('artworks')
                .upload(filename, fileToUpload)

            if (error) throw error

            // Create artwork entry with description
            await createArtwork({
                museumId: session.museum_id,
                sessionId: session.id,
                imagePath: data.path,
                labelText: description
            })

            // Redirect happens in createArtwork via server action
        } catch (err) {
            console.error('Upload failed', err)
            alert('Upload failed. Please try again.')
            setIsUploading(false)
        }
    }

    // Step 2: Preview Validation
    if (step === 'preview' && previewUrl) {
        return (
            <div className="flex flex-col h-screen bg-black text-white safe-area-top">
                <div className="absolute top-6 left-6 z-20">
                    <button onClick={handleRetake} className="p-3 bg-black/50 backdrop-blur-md rounded-full text-white/80 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 relative bg-black flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
                </div>

                <div className="p-6 pb-12 bg-black/90 backdrop-blur-sm safe-area-bottom">
                    <div className="flex gap-4">
                        <button onClick={handleRetake} className="flex-1 py-4 rounded-full font-medium text-white/70 hover:bg-white/10 transition-colors">
                            Retake
                        </button>
                        <button
                            onClick={handleConfirmImage}
                            className="flex-[2] btn-primary"
                        >
                            <Check size={20} className="mr-2" />
                            Confirm Artwork
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // Step 3: Add Details
    if (step === 'details' && previewUrl) {
        return (
            <div className="flex flex-col min-h-screen bg-[#FAFAF9] safe-area-top">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 flex items-center">
                    <button onClick={() => setStep('preview')} className="p-2 -ml-2 text-gray-500 hover:text-gray-800 transition-colors">
                        <ChevronLeft size={24} />
                    </button>
                    <h1 className="flex-1 text-center font-bold text-lg text-[#18181B] pr-8">
                        Add Description
                    </h1>
                </div>

                <div className="flex-1 px-6 pb-40 overflow-y-auto">
                    {/* Image Thumbnail */}
                    <div className="w-full aspect-video bg-gray-100 rounded-2xl overflow-hidden mb-6 shadow-sm border border-gray-100/50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={previewUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                    </div>

                    {/* Label Input Section */}
                    <div className="relative">
                        <div className="flex justify-between items-center mb-3 px-1">
                            <span className="text-sm font-semibold text-[#18181B]">Description / Label Text</span>
                            <span className="text-[10px] font-bold bg-[#FFF0E6] text-[#FF6A00] px-2 py-0.5 rounded-full tracking-wide">PRO TIP</span>
                        </div>
                        <div className="relative group">
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-white rounded-2xl p-4 text-[16px] text-[#18181B] border border-gray-200 placeholder-gray-300 resize-none h-40 focus:ring-2 focus:ring-[#FF6A00]/20 focus:border-[#FF6A00]/50 transition-all outline-none leading-relaxed"
                                placeholder="Enter details from the museum plaque here to help AI identify and explain the piece..."
                                autoFocus
                            />
                            <div className="absolute bottom-3 right-3 pointer-events-none">
                                <Sparkles size={16} className="text-[#FF6A00]/40" />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-gray-400 leading-relaxed px-1">
                            Paste the text from the museum label or type any details you see. Usually includes Title, Artist, Date, and Medium.
                        </p>
                    </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 z-50 safe-area-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
                    <button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="btn-primary w-full shadow-lg shadow-[#FF6A00]/20"
                    >
                        {isUploading ? (
                            <span className="flex items-center gap-2 justify-center">
                                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                Uploading Entry...
                            </span>
                        ) : (
                            <span className="flex items-center gap-2 justify-center">
                                <Sparkles size={18} />
                                Save to Collection
                                <ArrowRight size={18} className="opacity-80" />
                            </span>
                        )}
                    </button>
                </div>
            </div>
        )
    }

    // Step 1: Capture View (Default)
    return (
        <div className="flex flex-col min-h-screen bg-[#FAFAF9] safe-area-top p-6">
            {/* Header */}
            <div className="flex items-center mb-8 pt-4">
                <button onClick={() => router.back()} className="p-2 -ml-2 text-gray-500 hover:text-gray-800 transition-colors">
                    <ChevronLeft size={24} />
                </button>
                <h1 className="flex-1 text-center font-bold text-lg text-[#18181B] pr-8">
                    Upload Artwork
                </h1>
            </div>

            {/* Dashed Capture Area */}
            <div className="bg-white rounded-[40px] border-2 border-dashed border-[#FF6A00]/30 aspect-[3/4] flex flex-col items-center justify-center p-8 relative shadow-sm mb-6 hover:bg-[#FF6A00]/[0.02] transition-colors group">
                <div className="w-24 h-24 bg-[#FFF0E6] rounded-full flex items-center justify-center mb-6 text-[#FF6A00] group-hover:scale-110 transition-transform duration-300 shadow-inner">
                    <Camera size={40} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-[#18181B] mb-3">Capture Artwork</h3>
                <p className="text-gray-500 text-center text-sm px-6 mb-8 leading-relaxed">
                    Snap a clear photo of the artwork to add it to your collection.
                </p>

                <div className="w-full space-y-3 max-w-xs">
                    {/* Open Camera Button */}
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/heic,image/webp"
                        capture="environment"
                        className="hidden"
                        ref={cameraInputRef}
                        onChange={handleFileSelect}
                    />
                    <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="btn-primary w-full shadow-lg shadow-[#FF6A00]/20"
                    >
                        <Camera size={20} className="mr-2" />
                        Open Camera
                    </button>

                    {/* Select from Gallery Button */}
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/heic,image/webp"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-secondary w-full"
                    >
                        <ImageIcon size={20} className="mr-2" />
                        Select from Gallery
                    </button>
                </div>
            </div>

            <p className="text-[11px] text-center text-gray-400 mt-auto pb-6 px-8 leading-relaxed">
                By uploading, you allow our AI to analyze the image to provide historical context and artistic insights.
            </p>
        </div>
    )
}
