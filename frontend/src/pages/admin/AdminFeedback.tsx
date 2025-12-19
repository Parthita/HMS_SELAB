import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Search, Filter, Star, CheckCircle, Clock, MessageSquare } from 'lucide-react';
import './AdminFeedback.css';

const AdminFeedback: React.FC = () => {
  const { state } = useHotel();
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');

  const renderStars = (rating: number) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={`star ${star <= rating ? 'filled' : ''}`}
            fill={star <= rating ? 'currentColor' : 'none'}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredReviews = state.reviews.filter(review => {
    const matchesSearch = review.customer_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRating = ratingFilter === 'all' || review.rating.toString() === ratingFilter;
    return matchesSearch && matchesRating;
  });

  const getRatingStats = () => {
    const total = state.reviews.length;
    const average = total > 0 ? (state.reviews.reduce((sum, review) => sum + review.rating, 0) / total).toFixed(1) : 0;
    const distribution = [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: state.reviews.filter(r => r.rating === rating).length,
      percentage: total > 0 ? Math.round((state.reviews.filter(r => r.rating === rating).length / total) * 100) : 0
    }));

    return { total, average, distribution };
  };

  const stats = getRatingStats();

  return (
    <div className="admin-feedback">
      <div className="feedback-header">
        <h1 className="feedback-title">Guest Feedback</h1>
        <p className="feedback-subtitle">
          Manage and respond to guest reviews and feedback
        </p>
      </div>

      {/* Stats Overview */}
      <div className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <MessageSquare size={24} />
            </div>
            <div className="stat-content">
              <h3 className="stat-title">Total Reviews</h3>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Star size={24} />
            </div>
            <div className="stat-content">
              <h3 className="stat-title">Average Rating</h3>
              <p className="stat-value">{stats.average}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="distribution-section">
        <div className="distribution-card">
          <h3 className="distribution-title">Rating Distribution</h3>
          <div className="distribution-list">
            {stats.distribution.map((item) => (
              <div key={item.rating} className="distribution-item">
                <div className="rating-label">
                  <span className="rating-number">{item.rating}</span>
                  <Star size={16} className="star-icon" />
                </div>
                <div className="rating-bar">
                  <div
                    className="rating-fill"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <div className="rating-count">
                  {item.count} ({item.percentage}%)
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-card">
          <div className="search-group">
            <div className="search-input-wrapper">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search reviews..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <Filter size={20} className="filter-icon" />
            <select
              className="filter-select"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="reviews-section">
        <div className="reviews-grid">
          {filteredReviews.map((review) => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <div className="reviewer-info">
                  <h4 className="reviewer-name">Customer: {review.customer_id}</h4>
                </div>
                <div className="review-meta">
                  {renderStars(review.rating)}
                  <span className="review-date">{formatDate(review.date)}</span>
                </div>
              </div>

              <p className="review-comment">{review.comment}</p>

              <div className="review-actions">
                <button className="btn btn-sm btn-outline" onClick={() => alert(`Reply feature: Would open reply form for review by ${review.customer_id}`)}>
                  Reply
                </button>
                <button className="btn btn-sm btn-secondary" onClick={() => alert(`Review by ${review.customer_id} has been flagged for moderation.`)}>
                  Flag
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredReviews.length === 0 && (
          <div className="no-reviews">
            <p>No reviews found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFeedback;
