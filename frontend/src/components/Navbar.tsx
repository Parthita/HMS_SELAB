import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Menu, X, User, LogOut, LayoutDashboard, Calendar, DollarSign, Star, Settings, Briefcase, Home } from 'lucide-react';
import './Navbar.css';

interface NavbarProps {
  userType: 'customer' | 'admin' | 'staff';
}

const Navbar: React.FC<NavbarProps> = ({ userType }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { state, dispatch } = useHotel();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (userType === 'admin') {
      dispatch({ type: 'LOGOUT_ADMIN' });
      navigate('/admin/login');
    } else {
      dispatch({ type: 'LOGOUT_CUSTOMER' });
      navigate('/customer/login');
    }
    setIsMenuOpen(false);
  };

  const guestNavItems = [
    { path: '/customer/home', label: 'Home', icon: <LayoutDashboard size={18} /> },
    { path: '/customer/rooms', label: 'Rooms', icon: <Briefcase size={18} /> },
    { path: '/customer/services', label: 'Services', icon: <Settings size={18} /> },
    { path: '/customer/reviews', label: 'Reviews', icon: <Star size={18} /> },
    { path: '/customer/bill', label: 'My Bill', icon: <DollarSign size={18} /> },
    { path: '/customer/bookings', label: 'My Bookings', icon: <Calendar size={18} /> },
  ];

  const adminNavItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { path: '/admin/reservations', label: 'Reservations', icon: <Calendar size={18} /> },
    { path: '/admin/rooms', label: 'Rooms', icon: <Briefcase size={18} /> },
    { path: '/admin/billing', label: 'Billing', icon: <DollarSign size={18} /> },
    { path: '/admin/services', label: 'Services', icon: <Settings size={18} /> },
    { path: '/admin/service-requests', label: 'Requests', icon: <Briefcase size={18} /> },
    { path: '/admin/reports', label: 'Reports', icon: <Briefcase size={18} /> },
    { path: '/admin/feedback', label: 'Feedback', icon: <Star size={18} /> },
  ];

  const staffNavItems = [
    { path: '/staff/housekeeping', label: 'Housekeeping', icon: <Briefcase size={18} /> },
    { path: '/staff/food', label: 'Food Service', icon: <Briefcase size={18} /> },
    { path: '/staff/maintenance', label: 'Maintenance', icon: <Briefcase size={18} /> },
  ];

  const getNavItems = () => {
    switch (userType) {
      case 'admin':
        return adminNavItems;
      case 'staff':
        return staffNavItems;
      default:
        return guestNavItems;
    }
  };

  const navItems = getNavItems();

  const isLoginPage = location.pathname === '/admin/login' || location.pathname === '/customer/login';
  if (isLoginPage) {
    return null;
  }

  return (
    <nav className={`navbar ${userType}-navbar`}>
      <div className="navbar-container">
        <Link to={userType === 'admin' ? '/admin/dashboard' : (userType === 'staff' ? '/staff/housekeeping' : '/customer/home')} className="navbar-logo">
          SereneScape
        </Link>

        {/* Home Button - Always visible, leads to Landing page */}
        <Link to="/" className="nav-link home-link" title="Back to Portal Selection">
          <Home size={18} />
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-nav desktop-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}

          {(userType === 'admin' || userType === 'staff') && (
            <button onClick={handleLogout} className="nav-link logout-btn">
              <LogOut size={18} />
              Logout
            </button>
          )}

          {userType === 'customer' && (
            state.isCustomerLoggedIn ? (
              <button onClick={handleLogout} className="nav-link logout-btn">
                <LogOut size={18} />
                Logout
              </button>
            ) : (
              <Link to="/customer/login" className="nav-link admin-link">
                <User size={18} />
                Login
              </Link>
            )
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="mobile-nav">
          {/* Home Link - Portal Selection */}
          <Link
            to="/"
            className="mobile-nav-link home-link"
            onClick={() => setIsMenuOpen(false)}
          >
            <Home size={18} />
            <span>Portal Selection</span>
          </Link>

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`mobile-nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}

          {(userType === 'admin' || userType === 'staff') && (
            <button onClick={handleLogout} className="mobile-nav-link logout-btn">
              <LogOut size={18} />
              Logout
            </button>
          )}

          {userType === 'customer' && (
            state.isCustomerLoggedIn ? (
              <button onClick={handleLogout} className="mobile-nav-link logout-btn">
                <LogOut size={18} />
                Logout
              </button>
            ) : (
              <Link
                to="/customer/login"
                className="mobile-nav-link admin-link"
                onClick={() => setIsMenuOpen(false)}
              >
                <User size={18} />
                Login
              </Link>
            )
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
