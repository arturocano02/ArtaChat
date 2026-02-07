'use client'

import { useState, useEffect, useRef } from 'react'
import { sendMessage, getChatMessages, getOrCreateChat } from '@/app/actions_chat'
import { Send, Sparkles, Loader2 } from 'lucide-react'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    created_at: string
}

interface ChatInterfaceProps {
    artworkId: string
    artwork: any
}

export default function ChatInterface({ artworkId, artwork }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [chatId, setChatId] = useState<string | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Initialize chat and load messages
    useEffect(() => {
        async function initChat() {
            try {
                const chat = await getOrCreateChat(artworkId)
                setChatId(chat.id)

                const chatMessages = await getChatMessages(chat.id)
                setMessages(chatMessages)
            } catch (error) {
                console.error('Failed to initialize chat:', error)
            }
        }
        initChat()
    }, [artworkId])

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || !chatId || isLoading) return

        const userInput = input.trim()
        setInput('')
        setIsLoading(true)

        // Optimistic UI: Add user message immediately
        const tempUserMessage: Message = {
            id: 'temp-user',
            role: 'user',
            content: userInput,
            created_at: new Date().toISOString(),
        }
        setMessages(prev => [...prev, tempUserMessage])

        try {
            const { userMessage, aiMessage } = await sendMessage(chatId, artworkId, userInput)

            // Replace temp message with real messages
            setMessages(prev => {
                const withoutTemp = prev.filter(m => m.id !== 'temp-user')
                return [...withoutTemp, userMessage, aiMessage]
            })
        } catch (error) {
            console.error('Failed to send message:', error)
            // Remove temp message on error
            setMessages(prev => prev.filter(m => m.id !== 'temp-user'))
            alert('Failed to send message. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex flex-col h-full">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center px-6">
                        <Sparkles size={48} className="text-[#FF6A00] mb-4" />
                        <h3 className="text-lg font-semibold text-[#18181B] mb-2">
                            Ask me anything about this artwork
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            I'll help you understand the piece based on the museum label and art history.
                        </p>
                        <div className="space-y-2 w-full max-w-sm">
                            <button
                                onClick={() => setInput("What's the story behind this artwork?")}
                                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm text-gray-700 transition-colors"
                            >
                                What's the story behind this artwork?
                            </button>
                            <button
                                onClick={() => setInput("Tell me about the artist")}
                                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm text-gray-700 transition-colors"
                            >
                                Tell me about the artist
                            </button>
                            <button
                                onClick={() => setInput("What techniques were used?")}
                                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm text-gray-700 transition-colors"
                            >
                                What techniques were used?
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === 'user'
                                            ? 'bg-[#FF6A00] text-white'
                                            : 'bg-white border border-gray-100 text-gray-800'
                                        }`}
                                >
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                        {message.content}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3">
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <Loader2 size={16} className="animate-spin" />
                                        <span className="text-sm">Thinking...</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-100 bg-white p-4">
                <div className="flex gap-2 items-end">
                    <div className="flex-1 relative">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask about this artwork..."
                            rows={1}
                            className="w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]/20 focus:border-[#FF6A00] text-sm"
                            style={{ maxHeight: '120px' }}
                        />
                    </div>
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="flex-shrink-0 w-12 h-12 rounded-full bg-[#FF6A00] text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FF6A00]/90 transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    )
}
