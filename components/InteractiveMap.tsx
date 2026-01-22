import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Spot } from '../types';

interface InteractiveMapProps {
    spots: Spot[];
    selectedSpotId: string | null;
    onSpotSelect: (spot: Spot) => void;
    userLocation: { lat: number; lng: number } | null;
    recenterTrigger: number;
}

// Helper to center map when user location changes or trigger fires
const MapRecenter: React.FC<{ center: { lat: number; lng: number }, trigger: number }> = ({ center, trigger }) => {
    const map = useMap();
    useEffect(() => {
        map.flyTo([center.lat, center.lng], 15);
    }, [center, trigger, map]);
    return null;
};

// Create custom icons using DivIcon to match the previous Tailwind style
const createSpotIcon = (spot: Spot, isSelected: boolean) => {
    const getStatusColor = (status: Spot['status']) => {
        switch (status) {
            case 'Low': return 'border-accent-green text-accent-green shadow-[0_0_15px_rgba(34,197,94,0.4)]';
            case 'Med': return 'border-accent-yellow text-accent-yellow shadow-[0_0_15px_rgba(234,179,8,0.4)]';
            case 'High': return 'border-accent-red text-accent-red shadow-[0_0_15px_rgba(239,68,68,0.4)]';
            default: return 'border-gray-400 text-gray-400';
        }
    };
    
    const getBgColor = (status: Spot['status']) => {
        switch (status) {
           case 'Low': return 'bg-surface-dark';
           case 'Med': return 'bg-surface-dark';
           case 'High': return 'bg-surface-dark';
           default: return 'bg-gray-400';
       }
   }

    const sizeClass = isSelected ? 'w-12 h-12 text-sm' : 'w-10 h-10 text-xs';
    
    const html = `
        <div class="relative flex flex-col items-center justify-center transform transition-all duration-300">
            <div class="${sizeClass} rounded-full ${getBgColor(spot.status)} border-2 flex items-center justify-center shadow-lg ${getStatusColor(spot.status)} ${isSelected ? 'scale-110 bg-surface-light border-white' : ''}">
                <span class="font-bold font-display">${spot.occupancy}</span>
            </div>
             ${isSelected ? `<div class="absolute -bottom-1 w-2 h-2 rotate-45 bg-white"></div>` : ''}
        </div>
    `;

    return L.divIcon({
        html,
        className: '', // Remove default class to allow full Tailwind control
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
};

const userIcon = L.divIcon({
    html: `
        <div class="w-5 h-5 bg-primary rounded-full border-2 border-white shadow-[0_0_15px_rgba(19,127,236,0.8)] relative flex items-center justify-center">
             <div class="absolute w-full h-full bg-primary rounded-full animate-ping opacity-75"></div>
        </div>
    `,
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
});

const InteractiveMap: React.FC<InteractiveMapProps> = ({ spots, selectedSpotId, onSpotSelect, userLocation, recenterTrigger }) => {
    
    // Default center if no GPS (e.g., Central Park NY, or generic)
    const defaultCenter = { lat: 40.785091, lng: -73.968285 };
    const center = userLocation || defaultCenter;

    const selectedSpot = spots.find(s => s.id === selectedSpotId);

    return (
        <div className="absolute inset-0 z-0 bg-bg-dark">
            <MapContainer 
                center={[center.lat, center.lng]} 
                zoom={15} 
                scrollWheelZoom={true} 
                className="w-full h-full"
                zoomControl={false}
                attributionControl={false}
            >
                {/* Tile Layer - Dark Mode is handled via CSS in index.html */}
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {userLocation && <MapRecenter center={userLocation} trigger={recenterTrigger} />}

                {/* Path Tracing Line */}
                {userLocation && selectedSpot && (
                    <Polyline 
                        positions={[
                            [userLocation.lat, userLocation.lng],
                            [selectedSpot.coords.lat, selectedSpot.coords.lng]
                        ]}
                        pathOptions={{ 
                            color: '#137fec', 
                            weight: 4, 
                            opacity: 0.6, 
                            dashArray: '10, 10',
                            lineCap: 'round'
                        }} 
                    />
                )}

                {/* User Location Marker */}
                {userLocation && (
                    <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon} />
                )}

                {/* Study Spots */}
                {spots.map((spot) => (
                    <Marker
                        key={spot.id}
                        position={[spot.coords.lat, spot.coords.lng]}
                        icon={createSpotIcon(spot, selectedSpotId === spot.id)}
                        eventHandlers={{
                            click: () => onSpotSelect(spot),
                        }}
                    />
                ))}
            </MapContainer>
            
            {!userLocation && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-lg backdrop-blur-md">
                    Waiting for GPS...
                </div>
            )}
        </div>
    );
};

export default InteractiveMap;