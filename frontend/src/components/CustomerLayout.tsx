import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const CustomerLayout: React.FC = () => {
  return (
    <div className="customer-layout">
      <Navbar userType="customer" />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default CustomerLayout;
