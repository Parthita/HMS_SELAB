import React from 'react';
import { Service } from '../context/HotelContext';
import { X, Tag, Info, DollarSign } from 'lucide-react';
import './AddServiceModal.css'; // Reusing modal styles

interface ViewServiceModalProps {
    onClose: () => void;
    service: Service;
}

const ViewServiceModal: React.FC<ViewServiceModalProps> = ({ onClose, service }) => {
    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Service Details</h2>
                    <button onClick={onClose} className="close-button"><X size={24} /></button>
                </div>
                <div className="modal-form">
                    <div className="form-group">
                        <label><Tag size={18} /> Name</label>
                        <p>{service.name}</p>
                    </div>
                    <div className="form-group">
                        <label><Info size={18} /> Description</label>
                        <p>{service.description}</p>
                    </div>
                    <div className="form-group">
                        <label><DollarSign size={18} /> Price</label>
                        <p>{service.price > 0 ? formatCurrency(service.price) : 'Free'}</p>
                    </div>
                    <div className="form-group">
                        <label><Tag size={18} /> Category</label>
                        <p>{service.category}</p>
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewServiceModal;
