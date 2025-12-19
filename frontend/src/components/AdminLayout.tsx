import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import './AdminLayout.css';

const AdminLayout: React.FC = () => {
    return (
        <div className="admin-layout">
            <Navbar userType="admin" />
            <main className="admin-main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
