import React, { useState, useEffect } from 'react';
import { useHotel, Reservation } from '../../context/HotelContext';
import './CustomerBookings.css';
import { cancelReservation, modifyReservation } from '../../services/api';
import { Calendar, Check, X, Clock, Sun, Users, Edit } from 'lucide-react';
import ModifyBookingModal from '../../components/ModifyBookingModal';
import { getCustomerName } from '../../utils/helpers';

// --- CustomerBookings Component ---
const CustomerBookings: React.FC = () => {
    const { state, dispatch } = useHotel();
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

    const customerReservations = state.reservations.filter(
        res => res.customer_id === state.currentUser?.id
    );

    const handleCancelReservation = async (reservationId: string) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            try {
                await cancelReservation(reservationId);
                dispatch({ type: 'UPDATE_RESERVATION_STATUS', payload: { id: reservationId, status: 'cancelled' } });
            } catch (error) {
                console.error("Failed to cancel reservation", error);
            }
        }
    };

    const handleModifyClick = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        setModalOpen(true);
    };

    const getRoomName = (roomId: string) => {
      const room = state.rooms.find(r => r.id === roomId);
      return room ? room.name : 'Unknown Room';
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'confirmed': return <Check size={20} />;
            case 'pending': return <Clock size={20} />;
            case 'cancelled': return <X size={20} />;
            case 'checked-in': return <Sun size={20} />;
            default: return <Sun size={20} />;
        }
    };

    return (
        <div className="customer-bookings-page">
            {isModalOpen && selectedReservation && (
                <ModifyBookingModal
                    isOpen={isModalOpen}
                    onClose={() => setModalOpen(false)}
                    reservation={selectedReservation}
                />
            )}

            <div className="bookings-hero">
                <div className="hero-content">
                    <h1 className="hero-title">My Bookings</h1>
                    <p className="hero-subtitle">View, manage, and modify your upcoming reservations</p>
                </div>
            </div>

            <div className="container">
                <div className="customer-bookings">
                    <div className="bookings-list">
                        {customerReservations.length > 0 ? customerReservations.map(res => (
                            <div key={res.id} className={`booking-item status-${res.status}`}>
                                <div className="booking-header">
                                    <div className="booking-status">
                                        {getStatusIcon(res.status)}
                                        <span>{res.status}</span>
                                    </div>
                                    <div className="booking-id">#{res.id.substring(0, 8)}...</div>
                                </div>
                                <div className="booking-body">
                                    <h2 className="room-name">{getRoomName(res.roomId)}</h2>
                                    <div className="booking-dates">
                                        <div className="date-item">
                                            <Calendar size={16} />
                                            <span>Check-in: {res.checkIn}</span>
                                        </div>
                                        <div className="date-item">
                                            <Calendar size={16} />
                                            <span>Check-out: {res.checkOut}</span>
                                        </div>
                                    </div>
                                    <div className="booking-guests">
                                        <Users size={16} />
                                        <span>{res.guests} Guest(s)</span>
                                    </div>
                                    
                                    <div className="booking-total">
                                        
                                        <span>Total:</span>
                                        <span className="total-amount">
                                            ₹{(() => {
                                                const room = state.rooms.find(r => r.id === res.roomId);
                                                if (!room) return 'N/A';
                                                const nights = Math.ceil((new Date(res.checkOut).getTime() - new Date(res.checkIn).getTime()) / (1000 * 3600 * 24));
                                                return (room.price * nights).toLocaleString();
                                            })()}
                                        </span>
                                    </div>
                                </div>
                                <div className="booking-footer">
                                    {res.status !== 'cancelled' && res.status !== 'checked-out' && (
                                        <>
                                            <button className="btn btn-modify" onClick={() => handleModifyClick(res)}>
                                                <Edit size={14} /> Modify
                                            </button>
                                            <button className="btn btn-cancel" onClick={() => handleCancelReservation(res.id)}>
                                                <X size={14} /> Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )) : (
                            <p>You have no bookings.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerBookings;