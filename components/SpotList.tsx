import React from 'react';
import { Spot } from '../types';

interface SpotListProps {
    spots: Spot[];
    onSpotClick: (spot: Spot) => void;
    onBook: (spot: Spot) => void;
    favorites?: string[]; // Optional: visual cue for favorites in list
}

const SpotList: React.FC<SpotListProps> = ({ spots, onSpotClick, onBook, favorites = [] }) => {
    
    const getStatusColor = (status: Spot['status']) => {
        switch (status) {
            case 'Low': return 'text-accent-green';
            case 'Med': return 'text-accent-yellow';
            case 'High': return 'text-accent-red';
            default: return 'text-gray-400';
        }
    };
     const getStatusBg = (status: Spot['status']) => {
        switch (status) {
            case 'Low': return 'bg-accent-green';
            case 'Med': return 'bg-accent-yellow';
            case 'High': return 'bg-accent-red';
            default: return 'bg-gray-400';
        }
    };

    const handleNavigate = (e: React.MouseEvent, spot: Spot) => {
        e.stopPropagation();
        const url = `https://www.google.com/maps/dir/?api=1&destination=${spot.coords.lat},${spot.coords.lng}`;
        window.open(url, '_blank');
    };

    if (spots.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500 pt-20">
                 <span className="material-symbols-outlined text-5xl mb-2 opacity-50">search_off</span>
                 <p>No study spots found.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 pb-24 pt-2 px-4">
             {spots.map((spot) => (
                <div 
                    key={spot.id} 
                    className="group flex flex-col gap-3 rounded-xl bg-surface-dark p-3 shadow-lg border border-white/5 hover:border-primary/50 transition-all active:scale-[0.99]"
                    onClick={() => onSpotClick(spot)}
                >
                    <div className="flex gap-4">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-800">
                             <div 
                                className="absolute inset-0 bg-center bg-no-repeat bg-cover transition-transform duration-500 group-hover:scale-110" 
                                style={{ backgroundImage: `url(${spot.image})` }}
                             />
                             <div className="absolute top-1 left-1 bg-black/60 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1">
                                <span className="material-symbols-outlined text-white text-[10px]">straighten</span>
                                <span className="text-[10px] font-bold text-white">{spot.distance}</span>
                             </div>
                             {favorites.includes(spot.id) && (
                                 <div className="absolute bottom-1 right-1 bg-red-500 rounded-full p-1 shadow-md">
                                     <span className="material-symbols-outlined text-white text-[10px] block">favorite</span>
                                 </div>
                             )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between py-1">
                            <div>
                                <div className="flex justify-between items-start">
                                    <h3 className="text-white text-base font-bold leading-tight line-clamp-2 font-display">{spot.name}</h3>
                                    <div className={`flex items-center gap-1 shrink-0 ${getStatusColor(spot.status)}`}>
                                        <span className="material-symbols-outlined text-[16px]">equalizer</span>
                                        <span className="text-xs font-semibold">{spot.status}</span>
                                    </div>
                                </div>
                                <p className="text-gray-400 text-xs font-normal mt-1 flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[14px]">location_on</span>
                                    {spot.location} • {spot.openUntil === '24/7 Access' ? '24/7' : `Open until ${spot.openUntil}`}
                                </p>
                            </div>

                             <div className="flex items-center gap-2 mt-3">
                                <span className={`flex h-2 w-2 rounded-full ${getStatusBg(spot.status)} ${spot.status === 'Low' ? 'animate-pulse' : ''}`}></span>
                                <p className={`text-xs font-semibold leading-normal ${getStatusColor(spot.status)}`}>
                                    {spot.available > 0 ? `${spot.available}/${spot.capacity} seats available` : 'Full capacity'}
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2 mt-1">
                         <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onSpotClick(spot);
                            }}
                            className="flex-1 flex cursor-pointer items-center justify-center rounded-lg h-10 bg-surface-light text-gray-300 border border-white/10 text-sm font-semibold hover:bg-white/5 hover:text-white transition-all"
                        >
                            Details
                        </button>
                        <button 
                            onClick={(e) => handleNavigate(e, spot)}
                            className="w-12 flex cursor-pointer items-center justify-center rounded-lg h-10 bg-surface-light text-accent-green border border-white/10 hover:bg-white/5 transition-all"
                            title="Get Directions"
                        >
                             <span className="material-symbols-outlined text-[20px]">directions</span>
                        </button>
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onBook(spot);
                            }}
                            className="flex-[2] flex cursor-pointer items-center justify-center rounded-lg h-10 bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
                        >
                            Book Now
                        </button>
                    </div>
                </div>
             ))}
        </div>
    );
};

export default SpotList;