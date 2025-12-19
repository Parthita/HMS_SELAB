import React from 'react';
import { useHotel } from '../../context/HotelContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Users, Calendar, DollarSign, Clock, CheckCircle } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const { state } = useHotel();

  // Calculate KPIs
  const totalRevenue = state.bills.reduce((sum, bill) => sum + bill.total, 0);
  const occupancyRate = Math.round((state.reservations.filter(r => r.status === 'checked-in' || r.status === 'confirmed').length / 10) * 100);
  const activeReservations = state.reservations.filter(r => r.status === 'confirmed' || r.status === 'checked-in').length;
  const pendingCheckIns = state.reservations.filter(r => r.status === 'pending').length;

  // Chart data
  const revenueData = [
    { month: 'Jun', revenue: 65 },
    { month: 'Jul', revenue: 72 },
    { month: 'Aug', revenue: 80 },
    { month: 'Sep', revenue: 82 },
    { month: 'Oct', revenue: 75 },
    { month: 'Nov', revenue: 88 },
  ];

  const occupancyData = [
    { month: 'Jun', occupancy: 70 },
    { month: 'Jul', occupancy: 75 },
    { month: 'Aug', occupancy: 82 },
    { month: 'Sep', occupancy: 85 },
    { month: 'Oct', occupancy: 80 },
    { month: 'Nov', occupancy: 90 },
  ];

  const recentActivity = [
    {
      id: 1,
      guest: 'Laura Palmer',
      activity: 'New Reservation - Room 301',
      status: 'confirmed',
      time: '2 hours ago',
    },
    {
      id: 2,
      guest: 'Dale Cooper',
      activity: 'Service Request - Laundry',
      status: 'pending',
      time: '4 hours ago',
    },
    {
      id: 3,
      guest: 'Audrey Horne',
      activity: 'Submitted Feedback',
      status: 'completed',
      time: '6 hours ago',
    },
  ];

  const kpiCards = [
    {
      title: 'Total Revenue (Month)',
      value: `₹${totalRevenue.toLocaleString()}`,
      icon: <DollarSign size={24} />,
      color: 'green',
      change: '+12%',
    },
    {
      title: 'Occupancy Rate',
      value: `${occupancyRate}%`,
      icon: <TrendingUp size={24} />,
      color: 'blue',
      change: '+5%',
    },
    {
      title: 'Active Reservations',
      value: activeReservations.toString(),
      icon: <Users size={24} />,
      color: 'purple',
      change: '+3',
    },
    {
      title: 'Pending Check-ins',
      value: pendingCheckIns.toString(),
      icon: <Clock size={24} />,
      color: 'orange',
      change: '-2',
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle size={16} className="status-icon confirmed" />;
      case 'pending':
        return <Clock size={16} className="status-icon pending" />;
      case 'completed':
        return <CheckCircle size={16} className="status-icon completed" />;
      default:
        return <Clock size={16} className="status-icon" />;
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">
          Welcome back! Here's what's happening at SereneScape Hotel.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpiCards.map((kpi, index) => (
          <div key={index} className={`kpi-card ${kpi.color}`}>
            <div className="kpi-header">
              <div className="kpi-icon">{kpi.icon}</div>
              <div className="kpi-change">{kpi.change}</div>
            </div>
            <div className="kpi-content">
              <h3 className="kpi-title">{kpi.title}</h3>
              <p className="kpi-value">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-card">
          <h3 className="chart-title">Revenue Trend</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value}k`, 'Revenue']} />
                <Bar dataKey="revenue" fill="var(--accent-color)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Occupancy Rate</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={occupancyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`, 'Occupancy']} />
                <Line 
                  type="monotone" 
                  dataKey="occupancy" 
                  stroke="var(--accent-color)" 
                  strokeWidth={3}
                  dot={{ fill: 'var(--accent-color)', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="activity-section">
        <div className="activity-card">
          <h3 className="activity-title">Recent Activity</h3>
          <div className="activity-list">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-icon">
                  {getStatusIcon(activity.status)}
                </div>
                <div className="activity-content">
                  <div className="activity-header">
                    <span className="activity-guest">{activity.guest}</span>
                    <span className="activity-time">{activity.time}</span>
                  </div>
                  <p className="activity-description">{activity.activity}</p>
                </div>
                <div className="activity-status">
                  <span className={`status status-${activity.status}`}>
                    {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
