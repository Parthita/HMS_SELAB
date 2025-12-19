import React, { useState } from 'react';
import { useHotel, Room } from '../../context/HotelContext';
import { Plus, Edit, Trash2, Users, BedDouble } from 'lucide-react';
import { createRoom, updateRoom, deleteRoom } from '../../services/api';
import './AdminRooms.css';

interface RoomFormData {
    name: string;
    type: string;
    description: string;
    price: number;
    maxGuests: number;
    amenities: string;
    image: string;
}

const AdminRooms: React.FC = () => {
    const { state, dispatch } = useHotel();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);
    const [formData, setFormData] = useState<RoomFormData>({
        name: '',
        type: 'Double',
        description: '',
        price: 0,
        maxGuests: 2,
        amenities: '',
        image: ''
    });

    const resetForm = () => {
        setFormData({
            name: '',
            type: 'Double',
            description: '',
            price: 0,
            maxGuests: 2,
            amenities: '',
            image: ''
        });
        setEditingRoom(null);
    };

    const openAddModal = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (room: Room) => {
        setEditingRoom(room);
        setFormData({
            name: room.name,
            type: room.type,
            description: room.description || '',
            price: room.price,
            maxGuests: room.maxGuests,
            amenities: room.amenities.join(', '),
            image: room.image || ''
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const amenitiesArray = formData.amenities.split(',').map(a => a.trim()).filter(a => a);

        try {
            if (editingRoom) {
                const updatedRoom = await updateRoom(editingRoom.id, {
                    name: formData.name,
                    type: formData.type,
                    description: formData.description,
                    price: formData.price,
                    maxGuests: formData.maxGuests,
                    amenities: amenitiesArray,
                    image: formData.image || undefined
                });
                dispatch({ type: 'UPDATE_ROOM', payload: updatedRoom });
            } else {
                const newRoom = await createRoom({
                    name: formData.name,
                    type: formData.type,
                    description: formData.description,
                    price: formData.price,
                    maxGuests: formData.maxGuests,
                    amenities: amenitiesArray,
                    image: formData.image || undefined
                });
                dispatch({ type: 'ADD_ROOM', payload: newRoom });
            }
            setIsModalOpen(false);
            resetForm();
        } catch (err) {
            console.error('Failed to save room', err);
            alert('Failed to save room. Please try again.');
        }
    };

    const handleDeleteRoom = async (roomId: string) => {
        if (window.confirm('Are you sure you want to delete this room?')) {
            try {
                await deleteRoom(roomId);
                dispatch({ type: 'DELETE_ROOM', payload: roomId });
            } catch (err) {
                console.error('Failed to delete room', err);
                alert('Failed to delete room.');
            }
        }
    };

    return (
        <div className="admin-rooms">
            <div className="rooms-header">
                <div className="header-content">
                    <h1 className="rooms-title">Room Management</h1>
                    <p className="rooms-subtitle">
                        Add, edit, and manage hotel rooms
                    </p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <Plus size={18} />
                    Add Room
                </button>
            </div>

            <div className="rooms-stats">
                <div className="stat-card">
                    <BedDouble size={24} />
                    <div className="stat-info">
                        <span className="stat-value">{state.rooms.length}</span>
                        <span className="stat-label">Total Rooms</span>
                    </div>
                </div>
                <div className="stat-card">
                    <Users size={24} />
                    <div className="stat-info">
                        <span className="stat-value">{state.rooms.reduce((sum, r) => sum + r.maxGuests, 0)}</span>
                        <span className="stat-label">Max Capacity</span>
                    </div>
                </div>
            </div>

            <div className="rooms-grid">
                {state.rooms.map((room) => (
                    <div key={room.id} className="room-card">
                        <div className="room-image">
                            <img src={room.image} alt={room.name} />
                            <span className="room-type-badge">{room.type}</span>
                        </div>
                        <div className="room-details">
                            <h3 className="room-name">{room.name}</h3>
                            <p className="room-description">{room.description}</p>
                            <div className="room-info">
                                <span className="room-price">₹{room.price}/night</span>
                                <span className="room-guests">
                                    <Users size={16} /> {room.maxGuests} guests
                                </span>
                            </div>
                            <div className="room-amenities">
                                {room.amenities.slice(0, 3).map((amenity, i) => (
                                    <span key={i} className="amenity-tag">{amenity}</span>
                                ))}
                                {room.amenities.length > 3 && (
                                    <span className="amenity-tag more">+{room.amenities.length - 3}</span>
                                )}
                            </div>
                            <div className="room-actions">
                                <button className="btn btn-sm btn-outline" onClick={() => openEditModal(room)}>
                                    <Edit size={16} /> Edit
                                </button>
                                <button className="btn btn-sm btn-secondary" onClick={() => handleDeleteRoom(room.id)}>
                                    <Trash2 size={16} /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingRoom ? 'Edit Room' : 'Add New Room'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Room Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Type *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="Single">Single</option>
                                        <option value="Double">Double</option>
                                        <option value="Suite">Suite</option>
                                        <option value="Deluxe">Deluxe</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Max Guests *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={formData.maxGuests}
                                        onChange={(e) => setFormData({ ...formData, maxGuests: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Price per Night (₹) *</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                />
                            </div>
                            <div className="form-group">
                                <label>Amenities (comma-separated)</label>
                                <input
                                    type="text"
                                    value={formData.amenities}
                                    onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                                    placeholder="Free Wifi, Coffee Machine, Ocean View"
                                />
                            </div>
                            <div className="form-group">
                                <label>Image URL</label>
                                <input
                                    type="text"
                                    value={formData.image}
                                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                    placeholder="https://..."
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingRoom ? 'Update Room' : 'Add Room'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminRooms;
