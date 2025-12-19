import React, { useState, useEffect } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Calendar, Users, Star, Wifi, Car, Coffee, Waves } from 'lucide-react';
import BookingModal from '../../components/BookingModal';
import { Room } from '../../context/HotelContext';
import { useNavigate } from 'react-router-dom';
import { checkRoomAvailability } from '../../services/api';
import './Rooms.css';

const Rooms: React.FC = () => {
  const { state } = useHotel();
  const navigate = useNavigate();
  const [searchCriteria, setSearchCriteria] = useState({
    checkIn: '',
    checkOut: '',
    guests: 2,
  });
  const [filteredRooms, setFilteredRooms] = useState<Room[]>(state.rooms);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setFilteredRooms(state.rooms);
  }, [state.rooms]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCriteria.checkIn || !searchCriteria.checkOut) {
        alert("Please select both check-in and check-out dates.");
        return;
    }
    setIsLoading(true);
    try {
        const availableRooms = await checkRoomAvailability(searchCriteria);
        setFilteredRooms(availableRooms);
    } catch (error) {
        console.error("Failed to check availability", error);
        alert("Could not fetch available rooms. Please try again.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchCriteria({
      checkIn: '',
      checkOut: '',
      guests: 2,
    });
    setFilteredRooms(state.rooms);
  };

  const handleBookNow = (room: Room) => {
    if (state.isCustomerLoggedIn) {
      setSelectedRoom(room);
      setIsModalOpen(true);
    } else {
      navigate('/customer/login');
    }
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'free wifi':
        return <Wifi size={16} />;
      case 'coffee machine':
        return <Coffee size={16} />;
      case 'ocean view':
        return <Waves size={16} />;
      case 'room service':
        return <Star size={16} />;
      default:
        return <Star size={16} />;
    }
  };

  return (
    <div className="rooms">
      <div className="container">
        {/* Header */}
        <div className="rooms-header">
          <h1 className="section-title">Find Your Perfect Room</h1>
          <p className="section-subtitle">
            Choose from our carefully curated selection of luxurious accommodations
          </p>
        </div>

        {/* Search Form */}
        <div className="search-section">
          <div className="search-card">
            <h3 className="search-title">Make a Reservation</h3>
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-grid">
                <div className="form-group">
                  <label htmlFor="checkIn" className="form-label">
                    <Calendar size={18} />
                    Check-in
                  </label>
                  <input
                    type="date"
                    id="checkIn"
                    name="checkIn"
                    className="form-input"
                    value={searchCriteria.checkIn}
                    onChange={(e) => setSearchCriteria({ ...searchCriteria, checkIn: e.target.value })}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="checkOut" className="form-label">
                    <Calendar size={18} />
                    Check-out
                  </label>
                  <input
                    type="date"
                    id="checkOut"
                    name="checkOut"
                    className="form-input"
                    value={searchCriteria.checkOut}
                    onChange={(e) => setSearchCriteria({ ...searchCriteria, checkOut: e.target.value })}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="guests" className="form-label">
                    <Users size={18} />
                    Guests
                  </label>
                  <input
                    type="number"
                    id="guests"
                    name="guests"
                    className="form-input"
                    min="1"
                    max="8"
                    value={searchCriteria.guests}
                    onChange={(e) => setSearchCriteria({ ...searchCriteria, guests: parseInt(e.target.value) })}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <button type="submit" className="btn btn-primary search-btn">
                    Check Availability
                  </button>
                  <button type="button" className="btn btn-outline search-btn" onClick={handleClearSearch}>
                    Clear
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="rooms-grid">
          {filteredRooms.map((room) => (
            <div key={room.id} className="room-card">
              <div className="room-image">
                <img src={room.image} alt={room.name} />
                <div className="room-badge">
                  <span className="room-type">{room.type}</span>
                </div>
              </div>
              
              <div className="room-content">
                <div className="room-header">
                  <h3 className="room-name">{room.name}</h3>
                  <div className="room-price">
                    <span className="price-amount">₹{room.price}</span>
                    <span className="price-period">/ night</span>
                  </div>
                </div>
                
                <p className="room-description">{room.description}</p>
                
                <div className="room-amenities">
                  {room.amenities.map((amenity, index) => (
                    <div key={index} className="amenity-item">
                      {getAmenityIcon(amenity)}
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
                
                <div className="room-footer">
                  <div className="room-capacity">
                    <Users size={16} />
                    <span>Up to {room.maxGuests} guests</span>
                  </div>
                  <button className="btn btn-primary" onClick={() => handleBookNow(room)}>
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {isModalOpen && selectedRoom && (
        <BookingModal room={selectedRoom} onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
};

export default Rooms;
