import React, { useState } from 'react';
import { Spot } from '../types';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

interface SpotBottomSheetProps {
    spot: Spot | null;
    isOpen: boolean;
    onClose: () => void;
    isFavorite: boolean;
    onToggleFavorite: (id: string) => void;
    onBook: (spot: Spot) => void;
}

const SpotBottomSheet: React.FC<SpotBottomSheetProps> = ({ 
    spot, 
    isOpen, 
    onClose, 
    isFavorite, 
    onToggleFavorite,
    onBook 
}) => {
    const [tab, setTab] = useState<'overview' | 'reviews'>('overview');

    if (!spot) return null;

    const getStatusColor = (status: Spot['status']) => {
        switch (status) {
            case 'Low': return 'text-accent-green';
            case 'Med': return 'text-accent-yellow';
            case 'High': return 'text-accent-red';
            default: return 'text-gray-400';
        }
    };

    const handleNavigate = () => {
        // Open Google Maps Directions in new tab
        const url = `https://www.google.com/maps/dir/?api=1&destination=${spot.coords.lat},${spot.coords.lng}`;
        window.open(url, '_blank');
    };
    
    // Calculate average rating
    const avgRating = spot.reviews.length > 0 
        ? (spot.reviews.reduce((acc, curr) => acc + curr.rating, 0) / spot.reviews.length).toFixed(1) 
        : 'N/A';

    // Gradient definitions for the chart
    const gradientId = `colorPv-${spot.id}`;

    return (
        <div 
            className={`fixed bottom-0 left-0 right-0 z-40 transform transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
        >
             {/* Backdrop click to close */}
             {isOpen && (
                <div className="absolute -top-[100vh] left-0 w-full h-[100vh] bg-black/20 backdrop-blur-[2px]" onClick={onClose} />
             )}

            <div className="bg-surface-dark border-t border-white/10 rounded-t-2xl shadow-2xl overflow-hidden max-w-md mx-auto relative h-[85vh] flex flex-col">
                {/* Drag Handle & Close area */}
                <div className="w-full flex justify-center pt-3 pb-2 bg-surface-dark shrink-0 z-10" onClick={onClose}>
                    <div className="w-12 h-1.5 bg-gray-600/50 rounded-full"></div>
                </div>

                {/* Content Container with Scroll */}
                <div className="flex-1 overflow-y-auto hide-scrollbar">
                    
                    {/* Hero Image */}
                    <div className="relative h-56 w-full group">
                        <div className="absolute inset-0 bg-gradient-to-t from-surface-dark via-transparent to-transparent z-10" />
                        <img 
                            src={spot.image} 
                            alt={spot.name} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-4 left-5 z-20 w-full pr-5">
                             <div className="flex justify-between items-end">
                                <div>
                                    <h2 className="text-2xl font-bold text-white font-display leading-tight shadow-black drop-shadow-lg">{spot.name}</h2>
                                    <p className="text-gray-300 text-sm flex items-center gap-1 mt-1 drop-shadow-md">
                                        <span className="material-symbols-outlined text-base">location_on</span>
                                        {spot.location}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-white/10 px-5 bg-surface-dark sticky top-0 z-20">
                        <button 
                            onClick={() => setTab('overview')}
                            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${tab === 'overview' ? 'border-primary text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                        >
                            Overview
                        </button>
                        <button 
                            onClick={() => setTab('reviews')}
                            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${tab === 'reviews' ? 'border-primary text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                        >
                            Reviews ({spot.reviews.length})
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="p-5 pb-24">
                        {tab === 'overview' ? (
                            <div className="animate-fade-in space-y-6">
                                {/* Big Direction Button Row */}
                                <button 
                                    onClick={handleNavigate}
                                    className="w-full bg-accent-green hover:bg-green-500 text-white font-bold h-16 rounded-xl shadow-lg shadow-green-900/20 flex items-center justify-between px-6 transition-transform active:scale-[0.98] group border border-white/10"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                            <span className="material-symbols-outlined text-2xl group-hover:animate-pulse">navigation</span>
                                        </div>
                                        <div className="flex flex-col items-start">
                                            <span className="text-lg leading-none">Get Directions</span>
                                            <span className="text-xs opacity-80 font-normal mt-1">Navigate to {spot.name}</span>
                                        </div>
                                    </div>
                                    <span className="material-symbols-outlined text-2xl opacity-70">chevron_right</span>
                                </button>

                                {/* Key Stats */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-yellow-500 fill-1">star</span>
                                        <span className="font-bold text-white">{avgRating}</span>
                                        <span className="text-gray-500 text-sm">({spot.reviews.length} reviews)</span>
                                    </div>
                                    <span className={`px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold uppercase tracking-wider ${getStatusColor(spot.status)}`}>
                                        {spot.status === 'Med' ? 'Moderate' : spot.status} Crowd
                                    </span>
                                </div>

                                {/* Description */}
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wide">About</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed">{spot.description}</p>
                                </div>

                                {/* Live Occupancy Metric */}
                                <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                    <div className="flex justify-between items-baseline mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                                            <span className="text-xs uppercase text-gray-400 font-semibold tracking-wide">Live Occupancy</span>
                                        </div>
                                        <span className="text-3xl font-bold text-white font-display">{spot.occupancy}%</span>
                                    </div>
                                    
                                    <div className="h-24 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={spot.history}>
                                                <defs>
                                                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#137fec" stopOpacity={0.4}/>
                                                        <stop offset="95%" stopColor="#137fec" stopOpacity={0}/>
                                                    </linearGradient>
                                                </defs>
                                                <Tooltip 
                                                    contentStyle={{ backgroundColor: '#1c2127', border: 'none', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
                                                    itemStyle={{ color: '#fff' }}
                                                    labelStyle={{ display: 'none' }}
                                                />
                                                <Area 
                                                    type="monotone" 
                                                    dataKey="value" 
                                                    stroke="#137fec" 
                                                    strokeWidth={2}
                                                    fillOpacity={1} 
                                                    fill={`url(#${gradientId})`} 
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <p className="text-[10px] text-gray-500 text-center mt-1">Live sensor data • Updated 30s ago</p>
                                </div>

                                {/* Amenities */}
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Amenities</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {spot.amenities.map(amenity => (
                                            <div key={amenity} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300 flex items-center gap-1.5">
                                                <span className="material-symbols-outlined text-sm text-primary">check_circle</span>
                                                {amenity}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-fade-in space-y-4">
                                {spot.reviews.length > 0 ? (
                                    spot.reviews.map(review => (
                                        <div key={review.id} className="bg-white/5 rounded-xl p-4 border border-white/5">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <img src={review.userAvatar} alt={review.userName} className="w-8 h-8 rounded-full bg-gray-700" />
                                                    <div>
                                                        <p className="text-sm font-bold text-white">{review.userName}</p>
                                                        <div className="flex text-yellow-500 text-[10px]">
                                                            {[...Array(5)].map((_, i) => (
                                                                <span key={i} className={`material-symbols-outlined text-[12px] ${i < review.rating ? 'fill-1' : ''}`}>star</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-gray-500">{review.relativeTime}</span>
                                            </div>
                                            <p className="text-gray-300 text-sm">{review.text}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <p>No reviews yet.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons (Fixed Bottom) */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-surface-dark border-t border-white/10 flex gap-3 backdrop-blur-md">
                     <button 
                        onClick={handleNavigate}
                        className="flex-1 h-12 bg-surface-light border border-white/10 rounded-xl flex items-center justify-center gap-2 text-accent-green hover:bg-white/5 transition-colors"
                    >
                        <span className="material-symbols-outlined">directions</span>
                        <span className="font-semibold text-sm">Directions</span>
                    </button>
                    
                    <button 
                        onClick={() => onBook(spot)}
                        className="flex-[2] h-12 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                    >
                            <span className="material-symbols-outlined">calendar_month</span>
                            Book Now
                    </button>
                    
                    <button 
                            onClick={() => onToggleFavorite(spot.id)}
                            className={`w-12 h-12 border rounded-xl flex items-center justify-center transition-all shrink-0 ${isFavorite ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-surface-light border-white/10 text-gray-400 hover:text-white'}`}
                    >
                            <span className={`material-symbols-outlined ${isFavorite ? 'fill-1' : ''}`}>favorite</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SpotBottomSheet;