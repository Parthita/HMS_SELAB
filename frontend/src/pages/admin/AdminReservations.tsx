import React, { useState } from 'react';
import { useHotel, Reservation } from '../../context/HotelContext';
import { Search, Filter, Edit, Check, X, Eye, Plus } from 'lucide-react';
import AddReservationModal from '../../components/AddReservationModal';
import ViewReservationModal from '../../components/ViewReservationModal';
import { updateReservationStatus } from '../../services/api';
import { getCustomerName } from '../../utils/helpers';
import './AdminReservations.css';

const AdminReservations: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const getRoomName = (roomId: string) => {
    const room = state.rooms.find(r => r.id === roomId);
    return room ? room.name : 'Unknown Room';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleStatusUpdate = async (reservationId: string, newStatus: string) => {
    try {
      const updated = await updateReservationStatus(reservationId, newStatus);
      dispatch({
        type: 'UPDATE_RESERVATION',
        payload: updated,
      });
    } catch (err) {
      console.error('Failed to update reservation status', err);
      alert('Failed to update reservation status.');
    }
  };

  const openEditModal = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setIsAddModalOpen(true);
  };

  const openViewModal = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setIsViewModalOpen(true);
  };

  const filteredReservations = state.reservations.filter(reservation => {
    const matchesSearch = getCustomerName(reservation.customer_id, state.customers).toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getRoomName(reservation.roomId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusActions = (reservation: any) => {
    switch (reservation.status) {
      case 'pending':
        return (
          <button
            className="btn btn-sm btn-primary"
            onClick={() => handleStatusUpdate(reservation.id, 'confirmed')}
          >
            <Check size={16} />
            Approve
          </button>
        );
      case 'confirmed':
        return (
          <button
            className="btn btn-sm btn-primary"
            onClick={() => handleStatusUpdate(reservation.id, 'checked-in')}
          >
            <Check size={16} />
            Check In
          </button>
        );
      case 'checked-in':
        return (
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => handleStatusUpdate(reservation.id, 'checked-out')}
          >
            <X size={16} />
            Check Out
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="admin-reservations">
      <div className="reservations-header">
        <h1 className="reservations-title">Manage Reservations</h1>
        <p className="reservations-subtitle">
          View and manage all hotel reservations
        </p>
        <button className="btn btn-primary" onClick={() => {
          setSelectedReservation(null);
          setIsAddModalOpen(true);
        }}>
          <Plus size={18} />
          Add Reservation
        </button>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-card">
          <div className="search-group">
            <div className="search-input-wrapper">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search by guest name or room..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <Filter size={20} className="filter-icon" />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked-in">Checked In</option>
              <option value="checked-out">Checked Out</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reservations list */}
      <div className="reservations-list">
        {filteredReservations.map((reservation) => (
          <div key={reservation.id} className="reservation-card">
            <div className="reservation-card-header">
              <div className="reservation-card-header-left">
                <span className={`status-badge status-${reservation.status}`}>
                  {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1).replace('-', ' ')}
                </span>
              </div>
              <div className="reservation-card-header-right">
                <span className="reservation-card-id">#{reservation.id.substring(0, 8)}...</span>
              </div>
            </div>
            <div className="reservation-card-body">
              <div className="reservation-card-customer">
                <strong>{getCustomerName(reservation.customer_id, state.customers)}</strong>
              </div>
              <div className="reservation-card-room">
                {getRoomName(reservation.roomId)}
              </div>
              <div className="reservation-card-details">
                <div className="reservation-card-row">
                  <span>Check-in:</span>
                  <span>{formatDate(reservation.checkIn)}</span>
                </div>
                <div className="reservation-card-row">
                  <span>Check-out:</span>
                  <span>{formatDate(reservation.checkOut)}</span>
                </div>
                <div className="reservation-card-row">
                  <span>Guests:</span>
                  <span>{reservation.guests}</span>
                </div>
              </div>
            </div>
            <div className="reservation-card-footer">
              <div className="action-buttons">
                {getStatusActions(reservation)}
                <button className="btn btn-sm btn-outline" onClick={() => openViewModal(reservation)}>
                  <Eye size={16} />
                  View
                </button>
                <button className="btn btn-sm btn-outline" onClick={() => openEditModal(reservation)}>
                  <Edit size={16} />
                  Edit
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReservations.length === 0 && (
        <div className="no-reservations">
          <p>No reservations found matching your criteria.</p>
        </div>
      )}

      {isAddModalOpen && <AddReservationModal onClose={() => setIsAddModalOpen(false)} reservation={selectedReservation} />}
      {isViewModalOpen && selectedReservation && <ViewReservationModal onClose={() => setIsViewModalOpen(false)} reservation={selectedReservation} room={state.rooms.find(r => r.id === selectedReservation.roomId)} customer={state.customers.find(c => c.id === selectedReservation.customer_id)} />}
    </div>
  );
};

export default AdminReservations;
