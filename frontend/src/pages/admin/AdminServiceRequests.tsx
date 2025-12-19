import React, { useState, useEffect } from 'react';
import { Shirt, Car, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { getLaundryRequests, getCarRentals, updateLaundryRequestStatus, updateCarRentalStatus } from '../../services/api';
import './AdminServiceRequests.css';

interface LaundryRequest {
    id: string;
    reservation_id: string;
    customer_id: string;
    items: { item: string; quantity: number }[];
    status: string;
    createdAt: string;
    cost: number;
}

interface CarRental {
    id: string;
    reservation_id: string;
    customer_id: string;
    car_type: string;
    start_date: string;
    end_date: string;
    status: string;
    cost: number;
}

const AdminServiceRequests: React.FC = () => {
    const [laundryRequests, setLaundryRequests] = useState<LaundryRequest[]>([]);
    const [carRentals, setCarRentals] = useState<CarRental[]>([]);
    const [activeTab, setActiveTab] = useState<'laundry' | 'car'>('laundry');
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [laundry, cars] = await Promise.all([getLaundryRequests(), getCarRentals()]);
            setLaundryRequests(laundry);
            setCarRentals(cars);
        } catch (err) {
            console.error('Failed to fetch service requests', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleLaundryStatus = async (id: string, status: string) => {
        try {
            await updateLaundryRequestStatus(id, status);
            setLaundryRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
        } catch (err) {
            console.error('Failed to update laundry status', err);
            alert('Failed to update status');
        }
    };

    const handleCarStatus = async (id: string, status: string) => {
        try {
            await updateCarRentalStatus(id, status);
            setCarRentals(prev => prev.map(r => r.id === id ? { ...r, status } : r));
        } catch (err) {
            console.error('Failed to update car rental status', err);
            alert('Failed to update status');
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
            case 'confirmed':
                return <CheckCircle size={16} className="status-icon completed" />;
            case 'cancelled':
                return <XCircle size={16} className="status-icon cancelled" />;
            case 'in_progress':
                return <RefreshCw size={16} className="status-icon in-progress" />;
            default:
                return <Clock size={16} className="status-icon pending" />;
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (loading) {
        return <div className="admin-service-requests"><p>Loading...</p></div>;
    }

    return (
        <div className="admin-service-requests">
            <div className="requests-header">
                <h1 className="requests-title">Service Requests</h1>
                <p className="requests-subtitle">
                    Manage laundry and car rental requests from guests
                </p>
            </div>

            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'laundry' ? 'active' : ''}`}
                    onClick={() => setActiveTab('laundry')}
                >
                    <Shirt size={18} />
                    Laundry Requests ({laundryRequests.length})
                </button>
                <button
                    className={`tab ${activeTab === 'car' ? 'active' : ''}`}
                    onClick={() => setActiveTab('car')}
                >
                    <Car size={18} />
                    Car Rentals ({carRentals.length})
                </button>
            </div>

            {activeTab === 'laundry' && (
                <div className="requests-list">
                    {laundryRequests.length === 0 ? (
                        <p className="no-data">No laundry requests found.</p>
                    ) : (
                        laundryRequests.map((request) => (
                            <div key={request.id} className="request-card">
                                <div className="request-header">
                                    <div className="request-id">
                                        <Shirt size={20} />
                                        <span>#{request.id}</span>
                                    </div>
                                    <div className={`status-badge status-${request.status}`}>
                                        {getStatusIcon(request.status)}
                                        {request.status}
                                    </div>
                                </div>
                                <div className="request-body">
                                    <div className="request-info">
                                        <p><strong>Customer:</strong> {request.customer_id}</p>
                                        <p><strong>Reservation:</strong> {request.reservation_id}</p>
                                        <p><strong>Date:</strong> {formatDate(request.createdAt)}</p>
                                        <p><strong>Cost:</strong> ₹{request.cost}</p>
                                    </div>
                                    <div className="request-items">
                                        <strong>Items:</strong>
                                        <ul>
                                            {request.items.map((item, i) => (
                                                <li key={i}>{item.quantity}x {item.item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                                <div className="request-actions">
                                    {request.status === 'pending' && (
                                        <>
                                            <button className="btn btn-sm btn-primary" onClick={() => handleLaundryStatus(request.id, 'in_progress')}>
                                                Start Processing
                                            </button>
                                            <button className="btn btn-sm btn-secondary" onClick={() => handleLaundryStatus(request.id, 'cancelled')}>
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                    {request.status === 'in_progress' && (
                                        <button className="btn btn-sm btn-primary" onClick={() => handleLaundryStatus(request.id, 'completed')}>
                                            Mark Completed
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeTab === 'car' && (
                <div className="requests-list">
                    {carRentals.length === 0 ? (
                        <p className="no-data">No car rental requests found.</p>
                    ) : (
                        carRentals.map((rental) => (
                            <div key={rental.id} className="request-card">
                                <div className="request-header">
                                    <div className="request-id">
                                        <Car size={20} />
                                        <span>#{rental.id}</span>
                                    </div>
                                    <div className={`status-badge status-${rental.status}`}>
                                        {getStatusIcon(rental.status)}
                                        {rental.status}
                                    </div>
                                </div>
                                <div className="request-body">
                                    <div className="request-info">
                                        <p><strong>Customer:</strong> {rental.customer_id}</p>
                                        <p><strong>Car Type:</strong> {rental.car_type}</p>
                                        <p><strong>From:</strong> {formatDate(rental.start_date)}</p>
                                        <p><strong>To:</strong> {formatDate(rental.end_date)}</p>
                                        <p><strong>Cost:</strong> ₹{rental.cost}</p>
                                    </div>
                                </div>
                                <div className="request-actions">
                                    {rental.status === 'confirmed' && (
                                        <button className="btn btn-sm btn-primary" onClick={() => handleCarStatus(rental.id, 'completed')}>
                                            Mark Completed
                                        </button>
                                    )}
                                    {rental.status !== 'completed' && rental.status !== 'cancelled' && (
                                        <button className="btn btn-sm btn-secondary" onClick={() => handleCarStatus(rental.id, 'cancelled')}>
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminServiceRequests;
