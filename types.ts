export interface OccupancyHistory {
    time: string;
    value: number;
}

export interface Review {
    id: string;
    userName: string;
    userAvatar: string;
    rating: number;
    text: string;
    relativeTime: string;
}

export interface Spot {
    id: string;
    name: string;
    location: string;
    description: string;
    image: string;
    occupancy: number; // 0-100 percentage
    capacity: number;
    available: number;
    status: 'Low' | 'Med' | 'High' | 'Full';
    distance: string; // Display string
    coords: { lat: number; lng: number }; // Real GPS coordinates
    type: 'Library' | 'Cafe' | 'Public Hall' | 'Pod';
    amenities: string[];
    history: OccupancyHistory[];
    openUntil: string;
    reviews: Review[];
}

export interface Booking {
    id: string;
    spotId: string;
    spotName: string;
    location: string;
    date: string;
    timeRange: string;
    status: 'Confirmed' | 'Active' | 'Cancelled';
    image: string;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    isError?: boolean;
}

export type ViewMode = 'map' | 'list';
export type Tab = 'home' | 'bookings' | 'saved' | 'profile';