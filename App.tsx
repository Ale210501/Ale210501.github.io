import React, { useState, useEffect } from 'react';
import { ViewMode, Spot, Tab, Booking } from './types';
import { BASE_SPOTS } from './constants';
import InteractiveMap from './components/InteractiveMap';
import SpotList from './components/SpotList';
import SpotBottomSheet from './components/SpotBottomSheet';
import BookingsList from './components/BookingsList';
import AIChatOverlay from './components/AIChatOverlay';
import { generateRandomCoordinate, calculateDistance, formatDistance } from './utils';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  
  // Geolocation State
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  // Data State
  const [spots, setSpots] = useState<Spot[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['1'])); 
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Initialize: Get GPS and Generate Spots relative to user
  useEffect(() => {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const userPos = { lat: latitude, lng: longitude };
                setUserLocation(userPos);

                // Hydrate base spots with real random coordinates around the user
                const hydratedSpots: Spot[] = BASE_SPOTS.map(base => {
                    // Generate random location within 800 meters
                    const coords = generateRandomCoordinate(userPos.lat, userPos.lng, 800);
                    const distKm = calculateDistance(userPos.lat, userPos.lng, coords.lat, coords.lng);
                    
                    return {
                        ...base,
                        coords: coords,
                        distance: formatDistance(distKm)
                    };
                });
                setSpots(hydratedSpots);
            },
            (error) => {
                console.error("Error getting location:", error);
                setLocationError("Please enable GPS to find spots near you.");
                // Fallback: Generate spots around a default location if denied
                const defaultPos = { lat: 40.7128, lng: -74.0060 }; // NYC
                setUserLocation(defaultPos); 
                const hydratedSpots: Spot[] = BASE_SPOTS.map(base => {
                    const coords = generateRandomCoordinate(defaultPos.lat, defaultPos.lng, 800);
                    return { ...base, coords, distance: 'Nearby' };
                });
                setSpots(hydratedSpots);
            }
        );
    } else {
        setLocationError("Geolocation is not supported by this browser.");
    }
  }, []);

  // Simulate real-time occupancy updates
  useEffect(() => {
    const interval = setInterval(() => {
        setSpots(prevSpots => prevSpots.map(spot => {
            const change = Math.floor(Math.random() * 5) - 2;
            const newOccupancy = Math.max(0, Math.min(100, spot.occupancy + change));
            let newStatus: Spot['status'] = 'Low';
            if (newOccupancy > 80) newStatus = 'High';
            else if (newOccupancy > 50) newStatus = 'Med';
            return {
                ...spot,
                occupancy: newOccupancy,
                status: newStatus,
                available: Math.max(0, spot.capacity - Math.floor((newOccupancy / 100) * spot.capacity))
            };
        }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (toast) {
        const timer = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
      setToast({ message, type });
  };

  const handleSpotSelect = (spot: Spot) => {
    setSelectedSpotId(spot.id);
  };

  const closeBottomSheet = () => {
    setSelectedSpotId(null);
  };

  const toggleFavorite = (id: string) => {
      setFavorites(prev => {
          const next = new Set(prev);
          if (next.has(id)) {
              next.delete(id);
              showToast("Removed from Saved");
          } else {
              next.add(id);
              showToast("Added to Saved");
          }
          return next;
      });
  };

  const handleBookSpot = (spot: Spot) => {
    if (bookings.some(b => b.spotId === spot.id)) {
        showToast("You already have a booking here!", 'error');
        return;
    }

    const newBooking: Booking = {
        id: Math.random().toString(36).substr(2, 9),
        spotId: spot.id,
        spotName: spot.name,
        location: spot.location,
        date: 'Today',
        timeRange: 'Now - 2 Hours',
        status: 'Confirmed',
        image: spot.image
    };

    setBookings(prev => [newBooking, ...prev]);
    showToast(`Booked ${spot.name} successfully!`);
    setSelectedSpotId(null);
  };

  const handleCancelBooking = (id: string) => {
      setBookings(prev => prev.filter(b => b.id !== id));
      showToast("Reservation cancelled");
  };

  const handleAIRecommendation = (spotId: string) => {
      const spot = spots.find(s => s.id === spotId);
      if (spot) {
          setIsAIChatOpen(false);
          setSelectedSpotId(spot.id);
          // If in map mode, map will automatically fly to selection in InteractiveMap
      }
  };

  const selectedSpot = spots.find(s => s.id === selectedSpotId) || null;
  
  const getFilteredSpots = () => {
      let result = spots.filter(spot => {
        const matchesSearch = spot.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                spot.location.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = activeFilter === 'All' || spot.type === activeFilter || 
                            (activeFilter === 'Quiet' && spot.amenities.includes('Silent Zone')) ||
                            (activeFilter === 'WiFi' && (spot.amenities.includes('WiFi') || spot.amenities.includes('High-Speed WiFi')));
        return matchesSearch && matchesFilter;
      });

      if (activeTab === 'saved') {
          result = result.filter(spot => favorites.has(spot.id));
      }

      return result;
  };

  const filteredSpots = getFilteredSpots();

  const renderContent = () => {
      if (activeTab === 'home') {
          return viewMode === 'map' ? (
              <InteractiveMap 
                spots={filteredSpots} 
                selectedSpotId={selectedSpotId} 
                onSpotSelect={handleSpotSelect}
                userLocation={userLocation}
                recenterTrigger={recenterTrigger}
              />
          ) : (
              <div className="h-full pt-32 overflow-y-auto hide-scrollbar">
                <SpotList 
                    spots={filteredSpots} 
                    onSpotClick={handleSpotSelect} 
                    onBook={handleBookSpot}
                    favorites={Array.from(favorites)}
                />
              </div>
          );
      }
      if (activeTab === 'bookings') {
          return <BookingsList bookings={bookings} onCancel={handleCancelBooking} />;
      }
      if (activeTab === 'saved') {
          return (
            <div className="h-full pt-32 overflow-y-auto hide-scrollbar">
                <div className="px-4 mb-2">
                    <h2 className="text-2xl font-bold text-white font-display">Saved Spots</h2>
                </div>
                <SpotList 
                    spots={filteredSpots} 
                    onSpotClick={handleSpotSelect} 
                    onBook={handleBookSpot}
                    favorites={Array.from(favorites)}
                />
            </div>
          );
      }
      if (activeTab === 'profile') {
          return (
            <div className="h-full pt-32 px-6 flex flex-col items-center text-center">
                 <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-accent-green p-1 mb-4">
                     <div className="w-full h-full rounded-full bg-surface-dark border-4 border-surface-dark flex items-center justify-center">
                        <span className="material-symbols-outlined text-4xl text-white">person</span>
                     </div>
                 </div>
                 <h2 className="text-2xl font-bold text-white mb-1">Student User</h2>
                 <p className="text-gray-400 text-sm mb-6">Computer Science • Year 3</p>
                 
                 <div className="w-full grid grid-cols-2 gap-4">
                     <div className="bg-surface-dark p-4 rounded-xl border border-white/5">
                         <div className="text-2xl font-bold text-primary">{bookings.length}</div>
                         <div className="text-xs text-gray-400 uppercase tracking-wider">Active Bookings</div>
                     </div>
                     <div className="bg-surface-dark p-4 rounded-xl border border-white/5">
                         <div className="text-2xl font-bold text-accent-red">{favorites.size}</div>
                         <div className="text-xs text-gray-400 uppercase tracking-wider">Saved Spots</div>
                     </div>
                 </div>
            </div>
          );
      }
  };

  return (
    <div className="relative h-screen w-full max-w-md mx-auto bg-bg-dark flex flex-col shadow-2xl overflow-hidden border-x border-white/5">
        
        {/* Top Search Bar */}
        {(activeTab === 'home' || activeTab === 'saved') && (
            <div className="absolute top-0 left-0 right-0 z-[1001] pt-4 px-4 pb-2 bg-gradient-to-b from-bg-dark to-transparent pointer-events-none">
                <div className="pointer-events-auto bg-surface-dark/90 backdrop-blur-md rounded-xl shadow-lg border border-white/10 flex items-center p-1.5 mb-3">
                    <button className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white">
                        <span className="material-symbols-outlined">menu</span>
                    </button>
                    <input 
                        className="bg-transparent border-none focus:ring-0 text-white placeholder-gray-400 flex-1 h-10 px-2 text-base outline-none" 
                        placeholder={activeTab === 'saved' ? "Search saved spots..." : "Search libraries, cafes..."}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button className="w-10 h-10 flex items-center justify-center text-primary bg-primary/10 rounded-lg ml-1">
                        <span className="material-symbols-outlined">tune</span>
                    </button>
                </div>

                {/* Horizontal Filter Scroll */}
                <div className="pointer-events-auto flex gap-2 overflow-x-auto hide-scrollbar pb-2 mask-linear">
                    {['All', 'Library', 'Cafe', 'WiFi', 'Quiet'].map(filter => (
                        <button 
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium border whitespace-nowrap transition-all flex items-center gap-1.5
                                ${activeFilter === filter 
                                    ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                                    : 'bg-surface-dark/80 text-gray-300 border-white/10 backdrop-blur-md hover:bg-white/10'}`}
                        >
                            {filter === 'WiFi' && <span className="material-symbols-outlined text-base">wifi</span>}
                            {filter === 'Quiet' && <span className="material-symbols-outlined text-base">volume_off</span>}
                            {filter}
                        </button>
                    ))}
                </div>
            </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 relative w-full h-full overflow-hidden">
            {renderContent()}
        </div>

        {/* Floating Toast Notification */}
        <div className={`absolute top-24 left-0 right-0 z-[2000] flex justify-center pointer-events-none transition-opacity duration-300 ${toast ? 'opacity-100' : 'opacity-0'}`}>
             <div className={`px-4 py-2 rounded-full shadow-xl backdrop-blur-md flex items-center gap-2 border ${toast?.type === 'error' ? 'bg-red-500/20 border-red-500/50 text-red-200' : 'bg-green-500/20 border-green-500/50 text-green-200'}`}>
                 <span className="material-symbols-outlined text-lg">{toast?.type === 'error' ? 'error' : 'check_circle'}</span>
                 <span className="text-sm font-medium">{toast?.message}</span>
             </div>
        </div>
        
        {/* GPS Error Notification */}
        {locationError && !toast && (
             <div className="absolute top-24 left-0 right-0 z-[2000] flex justify-center pointer-events-none">
                 <div className="px-4 py-2 rounded-full shadow-xl backdrop-blur-md flex items-center gap-2 border bg-orange-500/20 border-orange-500/50 text-orange-200">
                     <span className="material-symbols-outlined text-lg">location_off</span>
                     <span className="text-sm font-medium">{locationError}</span>
                 </div>
            </div>
        )}

        {/* Map Overlay Controls */}
        {activeTab === 'home' && viewMode === 'map' && (
             <div className="absolute right-4 bottom-24 flex flex-col items-end gap-3 pointer-events-auto z-[1000]">
                <button 
                    onClick={() => {
                        if (userLocation) {
                            setRecenterTrigger(prev => prev + 1);
                        } else if ("geolocation" in navigator) {
                            navigator.geolocation.getCurrentPosition(
                                (pos) => setUserLocation({lat: pos.coords.latitude, lng: pos.coords.longitude}),
                                () => showToast("Could not get location", "error")
                            )
                        }
                    }}
                    className="w-12 h-12 rounded-xl bg-surface-dark/90 backdrop-blur-md flex items-center justify-center text-white shadow-lg border border-white/10 active:scale-95 transition-transform"
                >
                    <span className="material-symbols-outlined">my_location</span>
                </button>
                <button 
                    onClick={() => setViewMode('list')}
                    className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30 border border-white/10 active:scale-95 transition-transform"
                >
                    <span className="material-symbols-outlined">list</span>
                </button>
             </div>
        )}

         {/* List View Toggle */}
         {activeTab === 'home' && viewMode === 'list' && (
             <div className="absolute right-4 bottom-24 flex flex-col items-end gap-3 pointer-events-auto z-20">
                <button 
                    onClick={() => setViewMode('map')}
                    className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30 border border-white/10 active:scale-95 transition-transform"
                >
                    <span className="material-symbols-outlined">map</span>
                </button>
             </div>
        )}

        {!isAIChatOpen && (
            <button
                onClick={() => setIsAIChatOpen(true)}
                className="absolute left-4 bottom-24 w-14 h-14 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30 z-[1000] hover:scale-105 transition-transform animate-pulse-slow group"
            >
                <span className="material-symbols-outlined text-white text-2xl group-hover:rotate-12 transition-transform">smart_toy</span>
            </button>
        )}

        <AIChatOverlay 
            isOpen={isAIChatOpen} 
            onClose={() => setIsAIChatOpen(false)} 
            spots={spots}
            onSpotRecommend={handleAIRecommendation}
        />

        <SpotBottomSheet 
            spot={selectedSpot} 
            isOpen={!!selectedSpotId} 
            onClose={closeBottomSheet} 
            isFavorite={selectedSpot ? favorites.has(selectedSpot.id) : false}
            onToggleFavorite={toggleFavorite}
            onBook={handleBookSpot}
        />

        {/* Bottom Navigation */}
        <div className="relative z-[2000] flex justify-around items-center border-t border-white/10 bg-surface-dark/95 backdrop-blur-lg pb-6 pt-3 px-2">
            <button 
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-1 w-16 transition-colors ${activeTab === 'home' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}
            >
                <span className={`material-symbols-outlined text-[26px] ${activeTab === 'home' ? 'fill-1' : ''}`}>home</span>
                <span className="text-[10px] font-medium">Home</span>
            </button>
            <button 
                 onClick={() => setActiveTab('bookings')}
                 className={`flex flex-col items-center gap-1 w-16 transition-colors ${activeTab === 'bookings' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}
            >
                <div className="relative">
                    <span className={`material-symbols-outlined text-[26px] ${activeTab === 'bookings' ? 'fill-1' : ''}`}>calendar_month</span>
                    {bookings.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border border-surface-dark"></span>
                    )}
                </div>
                <span className="text-[10px] font-medium">Bookings</span>
            </button>
            <button 
                 onClick={() => setActiveTab('saved')}
                 className={`flex flex-col items-center gap-1 w-16 transition-colors ${activeTab === 'saved' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}
            >
                <span className={`material-symbols-outlined text-[26px] ${activeTab === 'saved' ? 'fill-1' : ''}`}>bookmark</span>
                <span className="text-[10px] font-medium">Saved</span>
            </button>
            <button 
                 onClick={() => setActiveTab('profile')}
                 className={`flex flex-col items-center gap-1 w-16 transition-colors ${activeTab === 'profile' ? 'text-primary' : 'text-gray-500 hover:text-white'}`}
            >
                <span className={`material-symbols-outlined text-[26px] ${activeTab === 'profile' ? 'fill-1' : ''}`}>person</span>
                <span className="text-[10px] font-medium">Profile</span>
            </button>
        </div>
    </div>
  );
}