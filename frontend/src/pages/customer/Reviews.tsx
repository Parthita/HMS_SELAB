import React, { useState, useEffect } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Star, Send, CheckCircle } from 'lucide-react';
import { getAverageRating, createReview } from '../../services/api';
import { getCustomerName } from '../../utils/helpers';
import './Reviews.css';

interface AverageRating {
    average_rating: number;
    review_count: number;
}

const Reviews: React.FC = () => {
    const { state, dispatch } = useHotel();
    const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
    const [averageRating, setAverageRating] = useState<AverageRating | null>(null);

    useEffect(() => {
        const fetchAverageRating = async () => {
            try {
                const ratingData = await getAverageRating();
                setAverageRating(ratingData);
            } catch (error) {
                console.error("Failed to fetch average rating", error);
            }
        };
        fetchAverageRating();
    }, []);

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!state.isCustomerLoggedIn || !state.currentUser) {
            alert("Please log in to submit a review.");
            return;
        }
        if (!(newReview.rating > 0 && newReview.comment)) return;

        try {
            const created = await createReview({
                customer_id: state.currentUser.id,
                rating: newReview.rating,
                comment: newReview.comment,
                date: new Date().toISOString().split('T')[0],
            });
            dispatch({ type: 'ADD_REVIEW', payload: created });
            setNewReview({ rating: 0, comment: '' });
            alert('Thank you for your review!');
        } catch (err) {
            console.error('Failed to submit review', err);
            alert('Failed to submit review. Please try again.');
        }
    };

    const renderStars = (rating: number, interactive: boolean = false) => (
        <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type={interactive ? 'button' : undefined}
                    className={`star ${star <= rating ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
                    onClick={interactive ? () => setNewReview({ ...newReview, rating: star }) : undefined}
                    disabled={!interactive}
                >
                    <Star size={20} fill="currentColor" />
                </button>
            ))}
        </div>
    );

    return (
        <div className="reviews">
            <div className="container">
                <div className="reviews-hero">
                    <div className="hero-content">
                        <h1 className="hero-title">Guest Reviews</h1>
                        <p className="hero-subtitle">What our guests say about us.</p>
                        <div className="hero-stats">
                            <div className="stat-item">
                                <div className="stat-number">{averageRating ? averageRating.average_rating.toFixed(1) : '...'}</div>
                                <div className="stat-label">Average Rating</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-number">{averageRating ? averageRating.review_count : '...'}</div>
                                <div className="stat-label">Total Reviews</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="reviews-grid">
                    {state.reviews.map((review, index) => (
                         <div key={review.id} className="review-card">
                             <div className="review-card-header">
                                <div className="reviewer-info">
                                     <h3 className="reviewer-name">{getCustomerName(review.customer_id, state.customers)}</h3>
                                     {renderStars(review.rating)}
                                 </div>
                             </div>
                             <p className="review-comment">{review.comment}</p>
                         </div>
                    ))}
                </div>

                {state.isCustomerLoggedIn && (
                    <div className="review-form-section">
                        <form onSubmit={handleSubmitReview} className="review-form">
                            <h2>Share Your Experience</h2>
                            <div className="form-group">
                                <label>Your Rating</label>
                                {renderStars(newReview.rating, true)}
                            </div>
                            <div className="form-group">
                                <label>Your Review</label>
                                <textarea
                                    rows={4}
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary">Submit Review</button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reviews;

