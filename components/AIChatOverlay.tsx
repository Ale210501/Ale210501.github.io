import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Spot, ChatMessage } from '../types';

interface AIChatOverlayProps {
    isOpen: boolean;
    onClose: () => void;
    spots: Spot[];
    onSpotRecommend: (spotId: string) => void;
}

const AIChatOverlay: React.FC<AIChatOverlayProps> = ({ isOpen, onClose, spots, onSpotRecommend }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: 'Hi! I can help you find the perfect study spot based on live data. What are you looking for?' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputValue.trim() || isLoading) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: inputValue
        };

        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsLoading(true);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Prepare context
            const spotsContext = JSON.stringify(spots.map(s => ({
                id: s.id,
                name: s.name,
                status: s.status,
                occupancy: s.occupancy,
                amenities: s.amenities,
                type: s.type,
                description: s.description
            })));

            const systemPrompt = `
                You are StudyBot, an assistant for a study spot finder app.
                Here is the LIVE data of spots: ${spotsContext}.
                User is looking for a recommendation.
                Rules:
                1. Be concise (max 2-3 sentences).
                2. Base your answer ONLY on the provided data.
                3. Mention "Live Occupancy" if it's high (>80%) or low (<30%).
                4. If you recommend a specific spot, mention its exact name so the user knows what to look for.
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: [
                    { role: 'user', parts: [{ text: systemPrompt + "\n\nUser Question: " + userMsg.text }] }
                ]
            });

            const modelMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: response.text || "I couldn't find a good match right now."
            };

            setMessages(prev => [...prev, modelMsg]);

        } catch (error) {
            console.error("AI Error:", error);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'model',
                text: "Sorry, I'm having trouble connecting to the network right now.",
                isError: true
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-[3000] flex flex-col bg-bg-dark/95 backdrop-blur-xl animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-surface-dark/50">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-lg">smart_toy</span>
                    </div>
                    <div>
                        <h3 className="font-bold text-white leading-none">StudyBot AI</h3>
                        <span className="text-[10px] text-green-400 font-medium">Online</span>
                    </div>
                </div>
                <button 
                    onClick={onClose}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400"
                >
                    <span className="material-symbols-outlined">close</span>
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
                {messages.map((msg) => (
                    <div 
                        key={msg.id} 
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div 
                            className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${
                                msg.role === 'user' 
                                    ? 'bg-primary text-white rounded-br-none' 
                                    : 'bg-surface-light border border-white/5 text-gray-200 rounded-bl-none'
                            } ${msg.isError ? 'border-red-500/50 text-red-200' : ''}`}
                        >
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-surface-light rounded-2xl rounded-bl-none p-3 border border-white/5 flex gap-1 items-center">
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-surface-dark border-t border-white/10 pb-8 sm:pb-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Ask about quiet spots, coffee..."
                        className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors placeholder-gray-500"
                    />
                    <button 
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isLoading}
                        className="w-12 h-12 bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-primary/20"
                    >
                        <span className="material-symbols-outlined">send</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AIChatOverlay;