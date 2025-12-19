import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import './StaffLayout.css';

const StaffLayout: React.FC = () => {
    return (
        <div className="staff-layout">
            <Navbar userType="staff" />
            <main className="staff-main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default StaffLayout;
