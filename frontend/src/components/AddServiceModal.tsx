import React, { useState, useEffect } from 'react';
import { useHotel, Service } from '../context/HotelContext';
import { X } from 'lucide-react';
import { createService, updateService } from '../services/api';
import './AddServiceModal.css';

interface AddServiceModalProps {
    onClose: () => void;
    service?: Service | null;
}

const AddServiceModal: React.FC<AddServiceModalProps> = ({ onClose, service }) => {
    const { dispatch } = useHotel();
    const [serviceData, setServiceData] = useState({
        name: '',
        description: '',
        price: 0,
        category: '',
    });

    useEffect(() => {
        if (service) {
            setServiceData({
                name: service.name,
                description: service.description,
                price: service.price,
                category: service.category,
            });
        }
    }, [service]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setServiceData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (service) {
                const updated = await updateService(service.id, {
                    ...serviceData,
                    price: Number(serviceData.price),
                });
                dispatch({ type: 'UPDATE_SERVICE', payload: updated });
            } else {
                const created = await createService({
                    ...serviceData,
                    price: Number(serviceData.price),
                });
                dispatch({ type: 'ADD_SERVICE', payload: created });
            }
            onClose();
        } catch (err) {
            console.error('Failed to save service', err);
            alert('Failed to save service.');
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>{service ? 'Edit Service' : 'Add New Service'}</h2>
                    <button onClick={onClose} className="close-button">
                        <X size={24} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="name">Service Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={serviceData.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={serviceData.description}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="price">Price</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            value={serviceData.price}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="category">Category</label>
                        <select
                            id="category"
                            name="category"
                            value={serviceData.category}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="">Select a category</option>
                            <option value="Dining">Dining</option>
                            <option value="Wellness">Wellness</option>
                            <option value="Housekeeping">Housekeeping</option>
                            <option value="Concierge">Concierge</option>
                            <option value="Transportation">Transportation</option>
                        </select>
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {service ? 'Save Changes' : 'Add Service'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddServiceModal;
