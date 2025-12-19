import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';

const ProtectedRoute: React.FC = () => {
    const { state } = useHotel();

    if (!state.isCustomerLoggedIn) {
        return <Navigate to="/customer/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
