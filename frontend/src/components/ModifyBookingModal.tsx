import React, { useState, useEffect } from 'react';
import { useHotel, Reservation } from '../context/HotelContext';
import { modifyReservation } from '../services/api';
import './AddReservationModal.css'; // Reusing modal styles for now

interface ModifyBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    reservation: Reservation;
}

const ModifyBookingModal: React.FC<ModifyBookingModalProps> = ({ isOpen, onClose, reservation }) => {
    const { dispatch } = useHotel();
    const [checkIn, setCheckIn] = useState(reservation?.checkIn || '');
    const [checkOut, setCheckOut] = useState(reservation?.checkOut || '');
    const [guests, setGuests] = useState(reservation?.guests || 1);

    useEffect(() => {
        if (reservation) {
            setCheckIn(reservation.checkIn);
            setCheckOut(reservation.checkOut);
            setGuests(reservation.guests);
        }
    }, [reservation]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reservation) return;

        try {
            const updatedReservation = await modifyReservation(reservation.id, { checkIn, checkOut, guests });
            dispatch({ type: 'UPDATE_RESERVATION', payload: updatedReservation });
            onClose();
        } catch (error) {
            console.error("Failed to modify reservation", error);
            alert("Failed to modify reservation. Please check dates and guest count.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Modify Reservation</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Check-in Date</label>
                        <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Check-out Date</label>
                        <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Guests</label>
                        <input type="number" min="1" value={guests} onChange={e => setGuests(parseInt(e.target.value, 10))} required />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModifyBookingModal;
