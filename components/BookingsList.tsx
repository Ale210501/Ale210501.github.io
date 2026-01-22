import React from 'react';
import { Booking } from '../types';

interface BookingsListProps {
    bookings: Booking[];
    onCancel: (id: string) => void;
}

const BookingsList: React.FC<BookingsListProps> = ({ bookings, onCancel }) => {
    if (bookings.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 p-8 text-center pt-32">
                <span className="material-symbols-outlined text-6xl mb-4 opacity-50">event_busy</span>
                <h3 className="text-xl font-bold text-white mb-2">No Bookings Yet</h3>
                <p className="text-sm">Find a spot on the map and book your study session.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 pb-24 pt-32 px-4 overflow-y-auto h-full hide-scrollbar">
            <h2 className="text-2xl font-bold text-white font-display mb-2">Your Sessions</h2>
            {bookings.map((booking) => (
                <div key={booking.id} className="bg-surface-dark border border-white/5 rounded-xl p-4 shadow-lg flex gap-4">
                     <div className="w-20 h-20 rounded-lg bg-gray-800 shrink-0 overflow-hidden">
                        <img src={booking.image} alt={booking.spotName} className="w-full h-full object-cover" />
                     </div>
                     <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                            <h3 className="text-white font-bold truncate">{booking.spotName}</h3>
                            <span className="text-[10px] font-bold bg-accent-green/20 text-accent-green px-2 py-0.5 rounded uppercase tracking-wider">
                                {booking.status}
                            </span>
                        </div>
                        <p className="text-gray-400 text-xs mt-0.5">{booking.location}</p>
                        
                        <div className="flex items-center gap-3 mt-3">
                            <div className="flex items-center gap-1.5 text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                                <span className="material-symbols-outlined text-sm">calendar_today</span>
                                {booking.date}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-300 bg-white/5 px-2 py-1 rounded">
                                <span className="material-symbols-outlined text-sm">schedule</span>
                                {booking.timeRange}
                            </div>
                        </div>
                        
                        <button 
                            onClick={() => onCancel(booking.id)}
                            className="mt-3 text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                        >
                            Cancel Reservation
                        </button>
                     </div>
                </div>
            ))}
        </div>
    );
};

export default BookingsList;