import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { X, Calendar, Users } from 'lucide-react';
import { Room } from '../context/HotelContext';
import { createReservation } from '../services/api';
import './BookingModal.css';

interface BookingModalProps {
    room: Room;
    onClose: () => void;
}

const BookingModal: React.FC<BookingModalProps> = ({ room, onClose }) => {
    const { state, dispatch } = useHotel();
    const [bookingDetails, setBookingDetails] = useState({
        checkIn: '',
        checkOut: '',
        guests: 2,
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setBookingDetails(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!state.currentUser) {
            alert("You must be logged in to book a room.");
            return;
        }

        const reservationData = {
            roomId: room.id,
            customer_id: state.currentUser.id,
            ...bookingDetails,
            guests: Number(bookingDetails.guests),
        };

        try {
            const newReservation = await createReservation(reservationData);
            dispatch({ type: 'ADD_RESERVATION', payload: newReservation });
            onClose();
        } catch (error) {
            console.error("Failed to create reservation", error);
            alert("Booking failed. Please try again.");
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Book {room.name}</h2>
                    <button onClick={onClose} className="close-button">
                        <X size={24} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="checkIn">
                            <Calendar size={18} /> Check-in
                        </label>
                        <input
                            type="date"
                            id="checkIn"
                            name="checkIn"
                            value={bookingDetails.checkIn}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="checkOut">
                            <Calendar size={18} /> Check-out
                        </label>
                        <input
                            type="date"
                            id="checkOut"
                            name="checkOut"
                            value={bookingDetails.checkOut}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="guests">
                            <Users size={18} /> Guests
                        </label>
                        <input
                            type="number"
                            id="guests"
                            name="guests"
                            min="1"
                            max={room.maxGuests}
                            value={bookingDetails.guests}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Confirm Booking
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BookingModal;
