import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wifi, Car, Utensils, Waves, Leaf, Star, Users, Award, Clock, Shield, Heart } from 'lucide-react';
import './Home.css';

const Home: React.FC = () => {
  const facilities = [
    {
      icon: <Waves size={48} />,
      title: 'Infinity Pool',
      description: 'Relax and unwind in our stunning rooftop infinity pool with panoramic city views.',
      image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&h=300&fit=crop',
    },
    {
      icon: <Utensils size={48} />,
      title: 'Gourmet Restaurant',
      description: 'Savor exquisite dishes prepared by our world-class chefs in a sophisticated setting.',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&h=300&fit=crop',
    },
    {
      icon: <Leaf size={48} />,
      title: 'Wellness Spa',
      description: 'Rejuvenate your body and mind with our wide range of therapeutic spa treatments.',
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=300&fit=crop',
    },
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content" data-aos="fade-right" data-aos-delay="200">
          <h1 className="hero-title">
            Welcome to
            <span className="hero-accent"> SereneScape</span>
          </h1>
          <p className="hero-description">
            Experience unparalleled luxury and exceptional hospitality. Discover a world of comfort, 
            elegance, and world-class service that will make your stay truly unforgettable.
          </p>
          <div className="hero-actions">
            <Link to="/customer/rooms" className="btn btn-primary" data-aos="fade-up" data-aos-delay="400">
              Book Now
              <ArrowRight size={20} />
            </Link>
            <Link to="/customer/services" className="btn btn-outline" data-aos="fade-up" data-aos-delay="500">
              Explore Services
            </Link>
          </div>
        </div>
        <div className="hero-image" data-aos="fade-left" data-aos-delay="300">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop"
            alt="Luxury Hotel"
            className="hero-img"
          />
        </div>
      </section>

      {/* Browse Section - Moved to top */}
      <section className="browse-section">
        <div className="container">
          <h2 className="section-title" data-aos="fade-up">Browse Our Offerings</h2>
          <p className="section-subtitle" data-aos="fade-up" data-aos-delay="100">
            Discover everything SereneScape has to offer for your perfect stay
          </p>
          
          <div className="browse-grid">
            <Link to="/customer/rooms" className="browse-card" data-aos="fade-up" data-aos-delay="200">
              <div className="browse-icon">
                <Waves size={48} />
              </div>
              <h3>Luxury Rooms</h3>
              <p>Choose from our carefully curated selection of luxurious accommodations</p>
              <div className="browse-action">
                <span>View Rooms</span>
                <ArrowRight size={20} />
              </div>
            </Link>
            
            <Link to="/customer/services" className="browse-card" data-aos="fade-up" data-aos-delay="300">
              <div className="browse-icon">
                <Utensils size={48} />
              </div>
              <h3>Premium Services</h3>
              <p>Experience our comprehensive range of services and amenities</p>
              <div className="browse-action">
                <span>Explore Services</span>
                <ArrowRight size={20} />
              </div>
            </Link>
            
            <Link to="/customer/reviews" className="browse-card" data-aos="fade-up" data-aos-delay="400">
              <div className="browse-icon">
                <Star size={48} />
              </div>
              <h3>Guest Reviews</h3>
              <p>Read what our guests say about their SereneScape experience</p>
              <div className="browse-action">
                <span>Read Reviews</span>
                <ArrowRight size={20} />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="facilities">
        <div className="container">
          <h2 className="section-title" data-aos="fade-up">Our Facilities</h2>
          <p className="section-subtitle" data-aos="fade-up" data-aos-delay="100">
            Discover the exceptional amenities that make SereneScape your perfect destination
          </p>
          
          <div className="facilities-grid">
            {facilities.map((facility, index) => (
              <div key={index} className="facility-card" data-aos="fade-up" data-aos-delay={200 + (index * 100)}>
                <div className="facility-image">
                  <img src={facility.image} alt={facility.title} />
                  <div className="facility-overlay">
                    <div className="facility-icon">{facility.icon}</div>
                  </div>
                </div>
                <div className="facility-content">
                  <h3 className="facility-title">{facility.title}</h3>
                  <p className="facility-description">{facility.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials">
        <div className="container">
          <h2 className="section-title" data-aos="fade-up">What Our Guests Say</h2>
          <p className="section-subtitle" data-aos="fade-up" data-aos-delay="100">
            Don't just take our word for it - hear from our satisfied guests
          </p>
          
          <div className="testimonials-grid">
            <div className="testimonial-card" data-aos="fade-up" data-aos-delay="200">
              <div className="testimonial-content">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={20} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p className="testimonial-text">
                  "Absolutely stunning hotel with exceptional service. The staff went above and beyond to make our stay memorable. Highly recommended!"
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    <Users size={24} />
                  </div>
                  <div className="author-info">
                    <h4>Sarah Johnson</h4>
                    <p>Business Traveler</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="testimonial-card" data-aos="fade-up" data-aos-delay="300">
              <div className="testimonial-content">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={20} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p className="testimonial-text">
                  "Perfect location, beautiful rooms, and amazing amenities. The spa services were incredible. We'll definitely be back!"
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    <Heart size={24} />
                  </div>
                  <div className="author-info">
                    <h4>Michael & Lisa Chen</h4>
                    <p>Honeymoon Couple</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="testimonial-card" data-aos="fade-up" data-aos-delay="400">
              <div className="testimonial-content">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={20} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p className="testimonial-text">
                  "Outstanding hospitality and attention to detail. The concierge service helped us plan the perfect city tour. Truly exceptional!"
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    <Award size={24} />
                  </div>
                  <div className="author-info">
                    <h4>David Rodriguez</h4>
                    <p>Frequent Guest</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Newsletter Section */}
      <section className="newsletter">
        <div className="container">
          <div className="newsletter-content">
            <div className="newsletter-text" data-aos="fade-right">
              <h2>Stay Updated</h2>
              <p>Subscribe to our newsletter for exclusive offers, special events, and travel tips</p>
            </div>
            <div className="newsletter-form" data-aos="fade-left" data-aos-delay="200">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="newsletter-input"
              />
              <button className="btn btn-primary">Subscribe</button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
