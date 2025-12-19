import React, { useState, useEffect } from 'react';
import { useHotel, Reservation } from '../context/HotelContext';
import { X, Calendar, Users, Bed } from 'lucide-react';
import { createReservation, modifyReservation } from '../services/api';
import './AddReservationModal.css';

interface AddReservationModalProps {
    onClose: () => void;
    reservation?: Reservation | null;
}

const AddReservationModal: React.FC<AddReservationModalProps> = ({ onClose, reservation }) => {
    const { state, dispatch } = useHotel();
    const [newReservation, setNewReservation] = useState({
        roomId: '',
        customer_id: '',
        checkIn: '',
        checkOut: '',
        guests: 1,
    });

    useEffect(() => {
        if (reservation) {
            setNewReservation({
                roomId: reservation.roomId,
                customer_id: reservation.customer_id,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                guests: reservation.guests,
            });
        }
    }, [reservation]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewReservation(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (reservation) {
                const updated = await modifyReservation(reservation.id, {
                    ...newReservation,
                    guests: Number(newReservation.guests),
                });
                dispatch({ type: 'UPDATE_RESERVATION', payload: updated });
            } else {
                const created = await createReservation({
                    ...newReservation,
                    guests: Number(newReservation.guests),
                    status: 'confirmed',
                });
                dispatch({ type: 'ADD_RESERVATION', payload: created });
            }
            onClose();
        } catch (err) {
            console.error('Failed to save reservation', err);
            alert('Failed to save reservation.');
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>{reservation ? 'Edit Reservation' : 'Add New Reservation'}</h2>
                    <button onClick={onClose} className="close-button"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="roomId"><Bed size={18} /> Room</label>
                        <select id="roomId" name="roomId" value={newReservation.roomId} onChange={handleInputChange} required>
                            <option value="">Select a room</option>
                            {state.rooms.map(room => (
                                <option key={room.id} value={room.id}>{room.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="customer_id"><Users size={18} /> Customer ID</label>
                        <input type="text" id="customer_id" name="customer_id" value={newReservation.customer_id} onChange={handleInputChange} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="checkIn"><Calendar size={18} /> Check-in</label>
                        <input type="date" id="checkIn" name="checkIn" value={newReservation.checkIn} onChange={handleInputChange} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="checkOut"><Calendar size={18} /> Check-out</label>
                        <input type="date" id="checkOut" name="checkOut" value={newReservation.checkOut} onChange={handleInputChange} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="guests"><Users size={18} /> Guests</label>
                        <input type="number" id="guests" name="guests" min="1" value={newReservation.guests} onChange={handleInputChange} required />
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
                        <button type="submit" className="btn btn-primary">{reservation ? 'Save Changes' : 'Add Reservation'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddReservationModal;