import React, { useState, useEffect } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Utensils, Leaf, Shirt, ConciergeBell, Car, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createLaundryRequest, createCarRental } from '../../services/api';
import './Services.css';

const Services: React.FC = () => {
    const { state } = useHotel();
    const navigate = useNavigate();

    // State for Laundry Form
    const [laundryItems, setLaundryItems] = useState('');
    const [laundryStatus, setLaundryStatus] = useState('');

    // State for Car Rental Form
    const [carType, setCarType] = useState('Sedan');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [carRentalStatus, setCarRentalStatus] = useState('');

    // Get transportation services from database, or use default car types
    const transportationServices = state.services.filter(s => s.category === 'Transportation');
    const defaultCarTypes = ['Sedan', 'SUV', 'Luxury', 'Van'];
    const carTypes = transportationServices.length > 0
        ? [...new Set(transportationServices.map(s => s.name))]
        : defaultCarTypes;

    useEffect(() => {
        if (carTypes.length > 0 && !carTypes.includes(carType)) {
            setCarType(carTypes[0]);
        }
    }, [carTypes, carType]);

    const getActiveReservation = () => {
        return state.reservations.find(r => r.customer_id === state.currentUser?.id && r.status === 'checked-in');
    };

    const handleLaundrySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const activeReservation = getActiveReservation();
        if (!state.isCustomerLoggedIn || !activeReservation) {
            alert('You must be checked-in to request laundry services.');
            return;
        }

        const laundryService = state.services.find(s => s.category === 'Laundry');
        if (!laundryService) {
            alert('Laundry service is currently unavailable.');
            return;
        }

        const requestData = {
            reservation_id: activeReservation.id,
            customer_id: state.currentUser!.id,
            items: laundryItems.split('\n').map(item => ({ item, quantity: 1 })), // Simplified
            cost: laundryService.price,
        };

        try {
            await createLaundryRequest(requestData);
            setLaundryStatus('Laundry request submitted successfully!');
            setLaundryItems('');
        } catch (error) {
            setLaundryStatus('Failed to submit laundry request.');
        }
    };

    const handleCarRentalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const activeReservation = getActiveReservation();
        if (!state.isCustomerLoggedIn || !activeReservation) {
            alert('You must have an active reservation to rent a car.');
            return;
        }

        const carService = state.services.find(s => s.name.includes(carType));
        if (!carService) {
            alert('Selected car type is unavailable.');
            return;
        }

        const requestData = {
            reservation_id: activeReservation.id,
            customer_id: state.currentUser!.id,
            car_type: carType,
            start_date: startDate,
            end_date: endDate,
            cost: carService.price * (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24), // daily rate
        };

        try {
            await createCarRental(requestData);
            setCarRentalStatus('Car rental request submitted successfully!');
            setCarType('Sedan');
            setStartDate('');
            setEndDate('');
        } catch (error) {
            setCarRentalStatus('Failed to submit car rental request.');
        }
    };

    return (
        <div className="services">
            <div className="container">
                <div className="services-hero">
                    <h1 className="hero-title">Premium Services</h1>
                    <p className="hero-subtitle">Laundry, Car Rentals, and More</p>
                </div>

                {/* Laundry Service Request Section */}
                <div className="service-request-section">
                    <div className="request-container">
                        <div className="request-header">
                            <h2 className="request-title">Laundry Service</h2>
                            <p className="request-subtitle">Enter items to be laundered, one per line.</p>
                        </div>
                        <div className="request-card">
                            <form onSubmit={handleLaundrySubmit} className="request-form">
                                <div className="form-group">
                                    <label htmlFor="laundryItems" className="form-label">Laundry Items</label>
                                    <textarea
                                        id="laundryItems"
                                        className="form-textarea"
                                        rows={4}
                                        placeholder="e.g., 2x Shirts, 1x Jeans"
                                        value={laundryItems}
                                        onChange={(e) => setLaundryItems(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="submit" className="btn btn-primary request-btn">
                                        <Shirt size={18} /> Submit Laundry Request
                                    </button>
                                </div>
                                {laundryStatus && <p className="status-message">{laundryStatus}</p>}
                            </form>
                        </div>
                    </div>
                </div>

                {/* Car Rental Service Request Section */}
                <div className="service-request-section">
                    <div className="request-container">
                        <div className="request-header">
                            <h2 className="request-title">Car Rental</h2>
                            <p className="request-subtitle">Rent a vehicle for your stay.</p>
                        </div>
                        <div className="request-card">
                            <form onSubmit={handleCarRentalSubmit} className="request-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="carType" className="form-label">Car Type</label>
                                        <select id="carType" value={carType} onChange={e => setCarType(e.target.value)} className="form-select" required>
                                            {carTypes.map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="startDate" className="form-label">Start Date</label>
                                        <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input" required />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="endDate" className="form-label">End Date</label>
                                        <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="form-input" required />
                                    </div>
                                </div>
                                <div className="form-actions">
                                    <button type="submit" className="btn btn-primary request-btn">
                                        <Car size={18} /> Submit Car Rental Request
                                    </button>
                                </div>
                                {carRentalStatus && <p className="status-message">{carRentalStatus}</p>}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Services;