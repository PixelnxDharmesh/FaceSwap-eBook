import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
    const navigate = useNavigate();

    let user = null;
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
        user = JSON.parse(storedUser);
    } else {
        console.log("user not get")
    }
    
    const handleBack = () => {
        if (user?.role === 'admin') {
            navigate('/dashboard');
        } else {
            navigate('/');
        }
    };

    return (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h1>404 - Page Not Found</h1>
            <p>The page you're looking for doesn't exist.</p>
            <button
                onClick={handleBack}
            >
                Back to Dashboard
            </button>
        </div>
    );
};

export default NotFound;
