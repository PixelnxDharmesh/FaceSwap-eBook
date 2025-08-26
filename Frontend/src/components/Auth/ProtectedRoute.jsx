import React from 'react';
import { Navigate } from 'react-router-dom';
import Cookies from 'js-cookie';

/**
 * ProtectedRoute restricts access based on user role and valid auth cookie.
 *
 * @param {ReactNode} children - The component(s) to render if access is allowed.
 * @param {string[]} allowedRoles - Array of roles allowed to access the route.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  let user = null;

  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch (error) {
    console.error("Invalid user data in localStorage:", error);
    localStorage.removeItem("user");
  }

  const token = Cookies.get('token'); 

  if (
    !token ||                 
    !user ||
    !user.role ||
    !Array.isArray(allowedRoles) ||
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/notfound" replace />;
  }

  return children;
};

export default ProtectedRoute;
