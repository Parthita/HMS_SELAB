import React from 'react';
import { useHotel } from '../../context/HotelContext';
import { updateFoodOrderStatus } from '../../services/api';
import './FoodManagementDashboard.css';
import { Check, X, Clock, Sun } from 'lucide-react';

const FoodManagementDashboard: React.FC = () => {
    const { state, dispatch } = useHotel();

    const handleStatusUpdate = async (orderId: string, status: string) => {
        await updateFoodOrderStatus(orderId, status);
        dispatch({ type: 'UPDATE_FOOD_ORDER_STATUS', payload: { id: orderId, status } });
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'delivered':
                return <Check size={20} />;
            case 'preparing':
                return <Clock size={20} />;
            case 'ready':
                return <Sun size={20} />;
            default:
                return <X size={20} />;
        }
    };

    return (
        <div className="food-management-dashboard-page">
            <div className="dashboard-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Food Management</h1>
                    <p className="hero-subtitle">
                        Manage and track all guest food and beverage orders
                    </p>
                </div>
            </div>
            <div className="container">
                <div className="food-management-dashboard">
                    <div className="order-list">
                        {state.foodOrders.map(order => (
                            <div key={order.id} className={`order-item status-${order.status}`}>
                                <div className="order-header">
                                    <h2 className="room-number">Order for Reservation {order.reservation_id}</h2>
                                    <div className={`order-status status-${order.status}`}>
                                        {getStatusIcon(order.status)}
                                        <span>{order.status}</span>
                                    </div>
                                </div>
                                <div className="order-body">
                                    <ul className="item-list">
                                        {order.items.map((item, index) => (
                                            <li key={index} className="item">{item}</li>
                                        ))}
                                    </ul>
                                    <p className="created-at">
                                        Ordered at: {new Date(order.createdAt).toLocaleTimeString()}
                                    </p>
                                </div>
                                <div className="order-footer">
                                    <div className="actions">
                                        <button className="btn btn-prepare" onClick={() => handleStatusUpdate(order.id, 'preparing')}>Preparing</button>
                                        <button className="btn btn-ready" onClick={() => handleStatusUpdate(order.id, 'ready')}>Ready</button>
                                        <button className="btn btn-delivered" onClick={() => handleStatusUpdate(order.id, 'delivered')}>Delivered</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FoodManagementDashboard;
