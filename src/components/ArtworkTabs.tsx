'use client'

import { useState } from 'react'
import { MessageCircle, MessageSquareText } from 'lucide-react'
import clsx from 'clsx'
import ChatInterface from '@/components/chat/ChatInterface'

type Tab = 'chat' | 'comments'

interface ArtworkTabsProps {
    artworkId: string
    artwork: any
}

export default function ArtworkTabs({ artworkId, artwork }: ArtworkTabsProps) {
    const [activeTab, setActiveTab] = useState<Tab>('chat')

    return (
        <div className="flex flex-col flex-1 overflow-hidden">
            {/* Tab Navigation */}
            <div className="flex bg-white border-b border-gray-100">
                <button
                    onClick={() => setActiveTab('chat')}
                    className={clsx(
                        "flex-1 py-4 text-sm font-semibold transition-all relative",
                        activeTab === 'chat'
                            ? "text-[#FF6A00]"
                            : "text-gray-400"
                    )}
                >
                    Chat
                    {activeTab === 'chat' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF6A00]" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('comments')}
                    className={clsx(
                        "flex-1 py-4 text-sm font-semibold transition-all relative",
                        activeTab === 'comments'
                            ? "text-[#FF6A00]"
                            : "text-gray-400"
                    )}
                >
                    Comments
                    {activeTab === 'comments' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF6A00]" />
                    )}
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden relative bg-white">
                {/* Chat Tab */}
                <div className={clsx("absolute inset-0 flex flex-col", activeTab === 'chat' ? 'z-10' : 'z-0 invisible')}>
                    <ChatInterface artworkId={artworkId} artwork={artwork} />
                </div>

                {/* Comments Tab */}
                <div className={clsx("absolute inset-0 flex flex-col", activeTab === 'comments' ? 'z-10' : 'z-0 invisible')}>
                    <div className="flex-1 flex items-center justify-center text-gray-400 p-6">
                        <div className="text-center">
                            <MessageSquareText size={48} className="mx-auto mb-3 text-gray-300" />
                            <p className="text-sm">Comments coming soon</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
