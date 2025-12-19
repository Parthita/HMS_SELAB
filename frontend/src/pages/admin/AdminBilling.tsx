import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Search, Filter, Eye, Download, DollarSign, Plus, X, CreditCard } from 'lucide-react';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import AddBillModal from '../../components/AddBillModal';
import { addBillItem, payBill } from '../../services/api'; 
import './AdminBilling.css';

// --- AddChargeModal Component ---
interface AddChargeModalProps {
    isOpen: boolean;
    onClose: () => void;
    billId: string | null;
}

const AddChargeModal: React.FC<AddChargeModalProps> = ({ isOpen, onClose, billId }) => {
    const { dispatch } = useHotel();
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState(0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!billId || !description || amount <= 0) {
            alert("Please fill in all fields.");
            return;
        }
        try {
            const updatedBill = await addBillItem(billId, { description, amount });
            dispatch({ type: 'UPDATE_BILL', payload: updatedBill });
            onClose();
        } catch (error) {
            console.error("Failed to add bill item", error);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
                <div className="modal-header">
                    <h2>Add Service Charge</h2>
                    <button onClick={onClose} className="close-button"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Description</label>
                        <input type="text" value={description} onChange={e => setDescription(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Amount</label>
                        <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} required />
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
                        <button type="submit" className="btn btn-primary">Add Charge</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- AdminBilling Component ---
const AdminBilling: React.FC = () => {
    const { state, dispatch } = useHotel();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isAddBillModalOpen, setAddBillModalOpen] = useState(false);
    const [isChargeModalOpen, setChargeModalOpen] = useState(false);
    const [selectedBillId, setSelectedBillId] = useState<string | null>(null);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

    const handleDownloadPDF = (bill: any) => {
        const customer = state.customers.find(c => c.id === bill.customer_id);
        const reservation = state.reservations.find(r => r.id === bill.reservation_id);
        if (customer && reservation) {
            generateInvoicePDF(bill, customer, reservation);
        } else {
            alert("Could not find customer or reservation for this bill.");
        }
    };
    
    const handleMarkAsPaid = async (billId: string) => {
        try {
            const updatedBill = await payBill(billId);
            dispatch({ type: 'UPDATE_BILL', payload: updatedBill });
        } catch (error) {
            console.error("Failed to mark bill as paid", error);
        }
    };

    const openChargeModal = (billId: string) => {
        setSelectedBillId(billId);
        setChargeModalOpen(true);
    };

    const getCustomerName = (customerId: string) => {
        const customer = state.customers.find(c => c.id === customerId);
        return customer ? customer.name : 'Unknown';
    };

    const filteredBills = state.bills.filter(bill => 
        (getCustomerName(bill.customer_id).toLowerCase().includes(searchTerm.toLowerCase()) || bill.id.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (statusFilter === 'all' || bill.status === statusFilter)
    );

    return (
        <div className="admin-billing">
            <AddChargeModal isOpen={isChargeModalOpen} onClose={() => setChargeModalOpen(false)} billId={selectedBillId} />
            {isAddBillModalOpen && <AddBillModal onClose={() => setAddBillModalOpen(false)} />}

            <div className="billing-header">
                <h1 className="billing-title">Billing Management</h1>
                <button className="btn btn-primary" onClick={() => setAddBillModalOpen(true)}>
                    <Plus size={18} /> Add Bill
                </button>
            </div>

            <div className="filters-section">
                 {/* Search and filter UI remains the same */}
            </div>

            <div className="billing-list">
                {filteredBills.map((bill) => (
                    <div key={bill.id} className="bill-card">
                        <div className="bill-card-header">
                            <div className="bill-card-header-left">
                                <span className="bill-card-id">#{bill.id.substring(0, 8)}...</span>
                                <span className={`status-badge status-${bill.status}`}>{bill.status}</span>
                            </div>
                            <div className="bill-card-header-right">
                                <span className="bill-card-date">{formatDate(bill.createdAt)}</span>
                            </div>
                        </div>
                        <div className="bill-card-body">
                            <div className="bill-card-customer">
                                <strong>Customer:</strong> {getCustomerName(bill.customer_id)}
                            </div>
                            <div className="bill-card-details">
                                <div className="bill-card-row">
                                    <span>Subtotal:</span>
                                    <span>{formatCurrency(bill.subtotal)}</span>
                                </div>
                                <div className="bill-card-row">
                                    <span>Tax:</span>
                                    <span>{formatCurrency(bill.tax)}</span>
                                </div>
                                <div className="bill-card-row">
                                    <span>Discount:</span>
                                    <span>{formatCurrency(bill.discount)}</span>
                                </div>
                                <div className="bill-card-row">
                                    <span>Advance:</span>
                                    <span>{formatCurrency(bill.advance_payment)}</span>
                                </div>
                                <div className="bill-card-row total">
                                    <span>Total:</span>
                                    <span>{formatCurrency(bill.total)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bill-card-footer">
                            <div className="action-buttons">
                                <button className="btn btn-sm btn-outline" onClick={() => openChargeModal(bill.id)}>
                                    <DollarSign size={16} /> Add Charge
                                </button>
                                <button className="btn btn-sm btn-outline" onClick={() => handleDownloadPDF(bill)}>
                                    <Download size={16} /> PDF
                                </button>
                                {bill.status === 'unpaid' && (
                                    <button className="btn btn-sm btn-outline" onClick={() => handleMarkAsPaid(bill.id)}>
                                        <CreditCard size={16} /> Mark as Paid
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminBilling;