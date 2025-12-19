import React from 'react';
import { useHotel } from '../../context/HotelContext';
import { updateHousekeepingStatus } from '../../services/api';
import './HousekeepingDashboard.css';
import { Check, X, Clock, Sun } from 'lucide-react';

const HousekeepingDashboard: React.FC = () => {
    const { state, dispatch } = useHotel();

    const handleStatusUpdate = async (taskId: string, status: string) => {
        await updateHousekeepingStatus(taskId, status);
        dispatch({ type: 'UPDATE_HOUSEKEEPING_STATUS', payload: { id: taskId, status } });
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'clean':
                return <Check size={20} />;
            case 'dirty':
                return <X size={20} />;
            case 'in-progress':
                return <Clock size={20} />;
            default:
                return <Sun size={20} />;
        }
    };

    return (
        <div className="housekeeping-dashboard-page">
            <div className="dashboard-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Housekeeping Dashboard</h1>
                    <p className="hero-subtitle">
                        Manage room cleaning status and assignments
                    </p>
                </div>
            </div>
            <div className="container">
                <div className="housekeeping-dashboard">
                    <div className="room-list">
                        {state.housekeepingTasks.map(task => (
                            <div key={task.id} className={`room-item status-${task.status}`}>
                                <div className="room-header">
                                    <h2 className="room-number">Room {task.roomId}</h2>
                                    <div className={`room-status status-${task.status}`}>
                                        {getStatusIcon(task.status)}
                                        <span>{task.status}</span>
                                    </div>
                                </div>
                                <div className="room-body">
                                    <p className="assigned-to">Assigned to: {task.assignedTo}</p>
                                </div>
                                <div className="room-footer">
                                    <div className="actions">
                                        <button className="btn btn-clean" onClick={() => handleStatusUpdate(task.id, 'clean')}>Mark as Clean</button>
                                        <button className="btn btn-dirty" onClick={() => handleStatusUpdate(task.id, 'dirty')}>Mark as Dirty</button>
                                        <button className="btn btn-inprogress" onClick={() => handleStatusUpdate(task.id, 'in-progress')}>Mark as In Progress</button>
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

export default HousekeepingDashboard;
