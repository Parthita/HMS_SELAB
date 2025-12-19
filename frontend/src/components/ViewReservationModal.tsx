import React from 'react';
import { Reservation, Room, Customer } from '../context/HotelContext';
import { X, Calendar, Users, Bed } from 'lucide-react';
import './AddReservationModal.css';

interface ViewReservationModalProps {
    onClose: () => void;
    reservation: Reservation;
    room: Room | undefined;
    customer: Customer | undefined;
}

const ViewReservationModal: React.FC<ViewReservationModalProps> = ({ onClose, reservation, room, customer }) => {
    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Reservation Details</h2>
                    <button onClick={onClose} className="close-button"><X size={24} /></button>
                </div>
                <div className="modal-form">
                    <div className="form-group">
                        <label><Bed size={18} /> Room</label>
                        <p>{room ? room.name : 'Unknown Room'}</p>
                    </div>
                    <div className="form-group">
                        <label><Users size={18} /> Customer</label>
                        <p>{customer ? customer.name : 'Unknown Customer'}</p>
                    </div>
                    <div className="form-group">
                        <label><Calendar size={18} /> Check-in</label>
                        <p>{reservation.checkIn}</p>
                    </div>
                    <div className="form-group">
                        <label><Calendar size={18} /> Check-out</label>
                        <p>{reservation.checkOut}</p>
                    </div>
                    <div className="form-group">
                        <label><Users size={18} /> Guests</label>
                        <p>{reservation.guests}</p>
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewReservationModal;
