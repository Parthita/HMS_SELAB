import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HotelProvider } from './context/HotelContext';

import CustomerLayout from './components/CustomerLayout';
import AdminLayout from './components/AdminLayout';
import StaffLayout from './components/StaffLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/customer/Landing';
import Home from './pages/customer/Home';
import Rooms from './pages/customer/Rooms';
import Services from './pages/customer/Services';
import Reviews from './pages/customer/Reviews';
import Bill from './pages/customer/Bill';
import CustomerBookings from './pages/customer/CustomerBookings';
import Login from './pages/customer/Login';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminReservations from './pages/admin/AdminReservations';
import AdminBilling from './pages/admin/AdminBilling';
import AdminServices from './pages/admin/AdminServices';
import AdminReports from './pages/admin/AdminReports';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminRooms from './pages/admin/AdminRooms';
import AdminServiceRequests from './pages/admin/AdminServiceRequests';

import HousekeepingDashboard from './pages/staff/HousekeepingDashboard';
import FoodManagementDashboard from './pages/staff/FoodManagementDashboard';
import MaintenanceDashboard from './pages/staff/MaintenanceDashboard';

import './App.css';

function App() {
  return (
    <HotelProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/customer/login" element={<Login />} />

            <Route path="/customer" element={<CustomerLayout />}>
              <Route path="home" element={<Home />} />
              <Route path="rooms" element={<Rooms />} />
              <Route path="services" element={<Services />} />
              <Route path="reviews" element={<Reviews />} />
              <Route element={<ProtectedRoute />}>
                <Route path="bill" element={<Bill />} />
                <Route path="bookings" element={<CustomerBookings />} />
              </Route>
            </Route>

            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="reservations" element={<AdminReservations />} />
              <Route path="billing" element={<AdminBilling />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="rooms" element={<AdminRooms />} />
              <Route path="service-requests" element={<AdminServiceRequests />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="feedback" element={<AdminFeedback />} />
            </Route>

            <Route path="/staff" element={<StaffLayout />}>
              <Route path="housekeeping" element={<HousekeepingDashboard />} />
              <Route path="food" element={<FoodManagementDashboard />} />
              <Route path="maintenance" element={<MaintenanceDashboard />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
          </Routes>
        </div>
      </Router>
    </HotelProvider>
  );
}

export default App;