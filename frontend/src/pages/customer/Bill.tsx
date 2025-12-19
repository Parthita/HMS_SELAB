import React, { useState, useEffect } from 'react';
import { useHotel, Bill as BillType, Reservation } from '../../context/HotelContext';
import { CreditCard, Download, Calendar, User, MapPin } from 'lucide-react';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { payBill } from '../../services/api';
import './Bill.css';

const Bill: React.FC = () => {
    const { state, dispatch } = useHotel();
    const [isPaying, setIsPaying] = useState(false);
    const [currentBill, setCurrentBill] = useState<BillType | null>(null);
    const [currentReservation, setCurrentReservation] = useState<Reservation | null>(null);

    useEffect(() => {
        const activeReservation = state.reservations.find(
            r => r.customer_id === state.currentUser?.id && (r.status === 'checked-in' || r.status === 'confirmed')
        );
        if (activeReservation) {
            const bill = state.bills.find(b => b.reservation_id === activeReservation.id);
            setCurrentReservation(activeReservation);
            setCurrentBill(bill || null);
        }
    }, [state.reservations, state.bills, state.currentUser]);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

    const handleDownloadPDF = () => {
        if (currentBill && state.currentUser && currentReservation) {
            generateInvoicePDF(currentBill, state.currentUser, currentReservation);
        } else {
            alert("Cannot generate PDF. Bill, Customer, or Reservation data is missing.");
        }
    };

    const handlePayment = async () => {
        if (!currentBill) return;

        setIsPaying(true);
        try {
            const updatedBill = await payBill(currentBill.id);
            dispatch({ type: 'UPDATE_BILL', payload: updatedBill });
        } catch (err) {
            console.error('Payment failed', err);
            alert('Payment failed. Please try again.');
        } finally {
            setIsPaying(false);
        }
    };

    if (!currentBill || !currentReservation) {
        return (
            <div className="bill"><div className="container"><div className="no-bill">
                <h2>No Bill Found</h2>
                <p>You don't have any active bills for your current reservations.</p>
            </div></div></div>
        );
    }

    // Rebuilding the JSX with the correct structure from Bill.css
    return (
        <div className="bill">
            <div className="container">
                <div className="bill-hero">
                    <div className="hero-content">
                        <h1 className="hero-title">Your Invoice</h1>
                        <p className="hero-subtitle">Review your bill details and manage your payment</p>
                        <div className="bill-status">
                            <div className={`status-badge status-${currentBill.status}`}>{currentBill.status}</div>
                        </div>
                    </div>
                </div>

                <div className="bill-summary">
                    <div className="summary-cards">
                        <div className="summary-card">
                            <div className="card-icon"><User size={24} /></div>
                            <div className="card-content"><h3>Guest</h3><p>{state.currentUser?.name}</p></div>
                        </div>
                        <div className="summary-card">
                            <div className="card-icon"><MapPin size={24} /></div>
                            <div className="card-content"><h3>Room</h3><p>{currentReservation.roomId}</p></div>
                        </div>
                        <div className="summary-card total-card">
                            <div className="card-icon"><CreditCard size={24} /></div>
                            <div className="card-content"><h3>Total Due</h3><p className="total-amount">{formatCurrency(currentBill.total)}</p></div>
                        </div>
                    </div>
                </div>

                <div className="bill-details-section">
                    <div className="bill-card">
                        <div className="bill-card-header">
                            <div className="hotel-info">
                                <h2 className="hotel-name">SereneScape Hotel</h2>
                                <p className="hotel-subtitle">Luxury Accommodation & Services</p>
                            </div>
                            <div className="invoice-info">
                                <div className="invoice-number"><span className="invoice-label">Invoice #</span><span className="invoice-value">{currentBill.id.substring(0,8)}</span></div>
                                <div className="invoice-date"><span className="date-label">Date:</span><span className="date-value">{formatDate(currentBill.createdAt)}</span></div>
                            </div>
                        </div>

                        <div className="bill-items">
                            <div className="items-header"><h3>Bill Items</h3></div>
                            <div className="items-table">
                                <div className="table-header" style={{gridTemplateColumns: '3fr 1fr'}}><div className="col-description">Description</div><div className="col-total">Amount</div></div>
                                {currentBill.items.map((item, index) => (
                                    <div key={index} className="table-row" style={{gridTemplateColumns: '3fr 1fr'}}>
                                        <div className="col-description"><span className="item-name">{item.description}</span></div>
                                        <div className="col-total">{formatCurrency(item.amount)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bill-totals">
                            <div className="totals-section">
                                <div className="total-row"><span className="total-label">Subtotal</span><span className="total-value">{formatCurrency(currentBill.subtotal)}</span></div>
                                <div className="total-row"><span className="total-label">Tax</span><span className="total-value">{formatCurrency(currentBill.tax)}</span></div>
                                <div className="total-row"><span className="total-label">Discount</span><span className="total-value">- {formatCurrency(currentBill.discount)}</span></div>
                                <div className="total-row"><span className="total-label">Advance Paid</span><span className="total-value">- {formatCurrency(currentBill.advance_payment)}</span></div>
                                <div className="total-row final-total"><span className="total-label">Total Due</span><span className="total-value">{formatCurrency(currentBill.total)}</span></div>
                            </div>
                        </div>

                        <div className="bill-actions">
                            <div className="action-buttons">
                                <button className="btn btn-secondary" onClick={handleDownloadPDF}><Download size={18} /> Download PDF</button>
                                {currentBill.status === 'unpaid' && (
                                    <button className="btn btn-primary" onClick={handlePayment} disabled={isPaying}>
                                        {isPaying ? 'Processing...' : 'Proceed to Payment'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Bill;