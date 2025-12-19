import React from 'react';
import { Link } from 'react-router-dom';
import { User, Shield, ArrowRight, Star, Clock, Users, Award } from 'lucide-react';
import './Landing.css';

const Landing: React.FC = () => {
  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <img
            src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1920&h=1080&fit=crop"
            alt="Luxury Hotel"
            className="hero-bg-image"
          />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="hero-content">
          <div className="container">
            <div className="hero-text" data-aos="fade-up" data-aos-delay="200">
              <h1 className="hero-title">
                Welcome to <span className="hero-accent">SereneScape</span>
              </h1>
              <p className="hero-description">
                Your gateway to luxury hospitality. Choose your experience and discover 
                the perfect blend of comfort, elegance, and exceptional service.
              </p>
              
              <div className="hero-stats" data-aos="fade-up" data-aos-delay="400">
                <div className="stat" data-aos="fade-up" data-aos-delay="500">
                  <div className="stat-icon">
                    <Star size={24} />
                  </div>
                  <div className="stat-content">
                    <div className="stat-number">4.9</div>
                    <div className="stat-label">Guest Rating</div>
                  </div>
                </div>
                <div className="stat" data-aos="fade-up" data-aos-delay="600">
                  <div className="stat-icon">
                    <Users size={24} />
                  </div>
                  <div className="stat-content">
                    <div className="stat-number">10K+</div>
                    <div className="stat-label">Happy Guests</div>
                  </div>
                </div>
                <div className="stat" data-aos="fade-up" data-aos-delay="700">
                  <div className="stat-icon">
                    <Award size={24} />
                  </div>
                  <div className="stat-content">
                    <div className="stat-number">15+</div>
                    <div className="stat-label">Awards Won</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Selection Section */}
      <section className="selection">
        <div className="container">
          <div className="selection-header" data-aos="fade-up">
            <h2 className="section-title">Choose Your Experience</h2>
            <p className="section-subtitle">
              Select how you'd like to interact with our hotel management system
            </p>
          </div>

          <div className="selection-cards">
            <Link to="/customer/home" className="selection-card customer-card" data-aos="fade-up" data-aos-delay="200">
              <div className="card-icon">
                <User size={48} />
              </div>
              <h3 className="card-title">Guest Portal</h3>
              <p className="card-description">
                Browse rooms, book services, view your bills, and manage your stay with our 
                user-friendly guest interface.
              </p>
              <div className="card-features">
                <div className="feature">
                  <Clock size={16} />
                  <span>24/7 Booking</span>
                </div>
                <div className="feature">
                  <Star size={16} />
                  <span>Service Requests</span>
                </div>
                <div className="feature">
                  <Users size={16} />
                  <span>Guest Reviews</span>
                </div>
              </div>
              <div className="card-action">
                <span>Enter as Guest</span>
                <ArrowRight size={20} />
              </div>
            </Link>

            <Link to="/admin/login" className="selection-card admin-card" data-aos="fade-up" data-aos-delay="300">
              <div className="card-icon">
                <Shield size={48} />
              </div>
              <h3 className="card-title">Admin Dashboard</h3>
              <p className="card-description">
                Manage reservations, handle billing, oversee services, and access 
                comprehensive reports for hotel operations.
              </p>
              <div className="card-features">
                <div className="feature">
                  <Users size={16} />
                  <span>Guest Management</span>
                </div>
                <div className="feature">
                  <Clock size={16} />
                  <span>Reservation Control</span>
                </div>
                <div className="feature">
                  <Award size={16} />
                  <span>Analytics & Reports</span>
                </div>
              </div>
              <div className="card-action">
                <span>Admin Access</span>
                <ArrowRight size={20} />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="features-header" data-aos="fade-up">
            <h2 className="section-title">Why Choose SereneScape?</h2>
            <p className="section-subtitle">
              Experience the perfect blend of technology and hospitality
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-item" data-aos="fade-up" data-aos-delay="200">
              <div className="feature-icon">
                <Clock size={32} />
              </div>
              <h3>Instant Booking</h3>
              <p>Book rooms and services instantly with our streamlined booking system</p>
            </div>
            <div className="feature-item" data-aos="fade-up" data-aos-delay="300">
              <div className="feature-icon">
                <Shield size={32} />
              </div>
              <h3>Secure Payments</h3>
              <p>Your financial information is protected with bank-level security</p>
            </div>
            <div className="feature-item" data-aos="fade-up" data-aos-delay="400">
              <div className="feature-icon">
                <Users size={32} />
              </div>
              <h3>24/7 Support</h3>
              <p>Round-the-clock customer support for all your needs</p>
            </div>
            <div className="feature-item" data-aos="fade-up" data-aos-delay="500">
              <div className="feature-icon">
                <Award size={32} />
              </div>
              <h3>Premium Service</h3>
              <p>Experience luxury hospitality with personalized attention</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Landing;
