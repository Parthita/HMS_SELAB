import React from 'react';
import { useHotel } from '../../context/HotelContext';
import { updateMaintenanceRequestStatus } from '../../services/api';
import './MaintenanceDashboard.css';
import { Check, X, Clock, Sun } from 'lucide-react';

const MaintenanceDashboard: React.FC = () => {
    const { state, dispatch } = useHotel();

    const handleStatusUpdate = async (requestId: string, status: string) => {
        await updateMaintenanceRequestStatus(requestId, status);
        dispatch({ type: 'UPDATE_MAINTENANCE_REQUEST_STATUS', payload: { id: requestId, status } });
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'resolved':
                return <Check size={20} />;
            case 'in-progress':
                return <Clock size={20} />;
            case 'pending':
                return <Sun size={20} />;
            default:
                return <X size={20} />;
        }
    };

    return (
        <div className="maintenance-dashboard-page">
            <div className="dashboard-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Maintenance</h1>
                    <p className="hero-subtitle">
                        Track and manage all maintenance requests
                    </p>
                </div>
            </div>
            <div className="container">
                <div className="maintenance-dashboard">
                    <div className="request-list">
                        {state.maintenanceRequests.map(request => (
                            <div key={request.id} className={`request-item status-${request.status}`}>
                                <div className="request-header">
                                    <h2 className="room-number">Request for Room {request.roomId}</h2>
                                    <div className={`request-status status-${request.status}`}>
                                        {getStatusIcon(request.status)}
                                        <span>{request.status}</span>
                                    </div>
                                </div>
                                <div className="request-body">
                                    <p className="request-description">{request.description}</p>
                                    <p className="reported-at">
                                        Reported at: {new Date(request.reportedAt).toLocaleString()}
                                    </p>
                                </div>
                                <div className="request-footer">
                                    <div className="actions">
                                        <button className="btn btn-inprogress" onClick={() => handleStatusUpdate(request.id, 'in-progress')}>In Progress</button>
                                        <button className="btn btn-resolved" onClick={() => handleStatusUpdate(request.id, 'resolved')}>Resolved</button>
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

export default MaintenanceDashboard;
