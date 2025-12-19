import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { X, User, DollarSign, Calendar } from 'lucide-react';
import { createBill } from '../services/api';
import './AddBillModal.css';

interface AddBillModalProps {
    onClose: () => void;
}

const AddBillModal: React.FC<AddBillModalProps> = ({ onClose }) => {
    const { dispatch } = useHotel();
    const [newBill, setNewBill] = useState({
        reservation_id: '',
        customer_id: '',
        total: 0,
        subtotal: 0,
        tax: 0,
        advance_payment: 0,
        discount: 0,
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewBill(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const created = await createBill({
                reservation_id: newBill.reservation_id,
                customer_id: newBill.customer_id,
                tax: Number(newBill.tax),
                discount: Number(newBill.discount),
                advance_payment: Number(newBill.advance_payment),
                // Start empty; use “Add Charge” in billing screen to append items.
                items: [],
            });
            dispatch({ type: 'ADD_BILL', payload: created });
            onClose();
        } catch (err) {
            console.error('Failed to create bill', err);
            alert('Failed to create bill.');
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Add New Bill</h2>
                    <button onClick={onClose} className="close-button"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Reservation ID</label>
                        <input type="text" name="reservation_id" value={newBill.reservation_id} onChange={handleInputChange} required />
                    </div>
                    <div className="form-group">
                        <label>Customer ID</label>
                        <input type="text" name="customer_id" value={newBill.customer_id} onChange={handleInputChange} required />
                    </div>
                     <div className="form-group">
                        <label>Total</label>
                        <input type="number" name="total" value={newBill.total} onChange={handleInputChange} required />
                    </div>
                    <div className="form-group">
                        <label>Subtotal</label>
                        <input type="number" name="subtotal" value={newBill.subtotal} onChange={handleInputChange} required />
                    </div>
                     <div className="form-group">
                        <label>Tax</label>
                        <input type="number" name="tax" value={newBill.tax} onChange={handleInputChange} required />
                    </div>
                     <div className="form-group">
                        <label>Advance Payment</label>
                        <input type="number" name="advance_payment" value={newBill.advance_payment} onChange={handleInputChange} />
                    </div>
                     <div className="form-group">
                        <label>Discount</label>
                        <input type="number" name="discount" value={newBill.discount} onChange={handleInputChange} />
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
                        <button type="submit" className="btn btn-primary">Add Bill</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddBillModal;