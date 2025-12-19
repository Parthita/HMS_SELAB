import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../../context/HotelContext';
import { getCustomer } from '../../services/api';
import { User, Lock, ArrowLeft } from 'lucide-react';
import './Login.css';

const Login: React.FC = () => {
    const [credentials, setCredentials] = useState({ username: 'user', password: 'password' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { dispatch } = useHotel();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const customer = await getCustomer(credentials.username, credentials.password);
            if (customer && customer.id) { // Check if customer object is valid
                dispatch({ type: 'LOGIN_CUSTOMER', payload: customer });
                navigate('/customer/home');
            } else {
                 // This case might not be reached if API throws 401, but as a fallback.
                setError('Invalid username or password');
            }
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value,
        });
        if (error) setError('');
    };

    return (
        <div className="customer-login">
            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <h1>Customer Login</h1>
                        <p>Sign in to book rooms and manage your stay</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        {error && <div className="error-message">{error}</div>}

                        <div className="form-group">
                            <label htmlFor="username"><User size={18} /> Username</label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={credentials.username}
                                onChange={handleInputChange}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password"><Lock size={18} /> Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={credentials.password}
                                onChange={handleInputChange}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary login-btn" disabled={isLoading}>
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="login-footer">
                        <a href="/" className="back-link"><ArrowLeft size={16} /> Back to Main Site</a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;