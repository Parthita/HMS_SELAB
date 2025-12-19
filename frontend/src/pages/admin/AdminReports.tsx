import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Users, DollarSign, Star } from 'lucide-react';
import { getRevenueReport, getAverageRating, getOccupancyReport } from '../../services/api';
import './AdminReports.css';

interface RevenueReport {
    total_revenue: number;
    from_bills: number;
}

interface AverageRating {
    average_rating: number;
    review_count: number;
}

interface OccupancyReport {
    period: string;
    total_reservations_in_period: number;
    average_occupancy_rate: number;
}

const AdminReports: React.FC = () => {
    const [revenueReport, setRevenueReport] = useState<RevenueReport | null>(null);
    const [averageRating, setAverageRating] = useState<AverageRating | null>(null);
    const [occupancyReport, setOccupancyReport] = useState<OccupancyReport | null>(null);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const revenue = await getRevenueReport();
                setRevenueReport(revenue);
                const rating = await getAverageRating();
                setAverageRating(rating);
            } catch (error) {
                console.error("Failed to fetch reports", error);
            }
        };
        fetchReports();
    }, []);

    const handleFetchOccupancy = async () => {
        if (!startDate || !endDate) {
            alert("Please select both a start and end date.");
            return;
        }
        try {
            const occupancy = await getOccupancyReport(startDate, endDate);
            setOccupancyReport(occupancy);
        } catch (error) {
            console.error("Failed to fetch occupancy report", error);
        }
    };
    
    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    return (
        <div className="admin-reports">
            <div className="reports-header">
                <h1 className="reports-title">Reports & Analytics</h1>
                <p className="reports-subtitle">Live insights into hotel performance</p>
            </div>

            {/* Metrics Cards */}
            <div className="metrics-grid">
                <div className="metric-card green">
                    <div className="metric-icon"><DollarSign size={24} /></div>
                    <div className="metric-content">
                        <h3 className="metric-title">Total Revenue</h3>
                        <p className="metric-value">{revenueReport ? formatCurrency(revenueReport.total_revenue) : 'Loading...'}</p>
                        <span className="metric-change">{revenueReport ? `${revenueReport.from_bills} paid bills` : ''}</span>
                    </div>
                </div>
                <div className="metric-card purple">
                    <div className="metric-icon"><Star size={24} /></div>
                    <div className="metric-content">
                        <h3 className="metric-title">Average Rating</h3>
                        <p className="metric-value">{averageRating ? `${averageRating.average_rating} / 5` : 'Loading...'}</p>
                        <span className="metric-change">{averageRating ? `${averageRating.review_count} reviews` : ''}</span>
                    </div>
                </div>
            </div>

            {/* Occupancy Report Section */}
            <div className="charts-section">
                <div className="chart-card">
                    <h3 className="chart-title">Occupancy Report</h3>
                    <div className="report-controls">
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                        <button className="btn btn-primary" onClick={handleFetchOccupancy}>Get Occupancy</button>
                    </div>
                    {occupancyReport && (
                        <div className="report-results">
                            <h4>Report for {occupancyReport.period}</h4>
                            <p><strong>Average Occupancy Rate:</strong> {occupancyReport.average_occupancy_rate}%</p>
                            <p><strong>Total Reservations in Period:</strong> {occupancyReport.total_reservations_in_period}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminReports;