import React, { useState, useEffect } from "react";
import { Link ,useLocation } from "react-router-dom";
import Cookies from "js-cookie";
import LogoutButton from "./LogoutButton";

const Navbar = ({ showLogin, setShowLogin, showSignup, setShowSignup, setIsLoggedIn }) => {

  const [isLoggedIn, setLocalLogin] = useState(!!Cookies.get("token"));
  const [role, setRole] = useState(null);
  // const location = useLocation();
  // const hideBackButton = ["/dashboard", "/"].includes(location.pathname);

  useEffect(() => {
    const token = Cookies.get("token");
    setLocalLogin(!!token);

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setRole(user?.role || null);
      } catch {
        setRole(null);
      }
    }
  }, [showLogin, showSignup]);

  return (
    <div className="navbar mb-6">
      <ul
        style={{
          display: "flex",
          justifyContent: "space-around",
          listStyleType: "none",
          alignItems: "center",
        }}
      >
       {(!isLoggedIn || role !== "admin") && (
          <>
            <li><Link to="/">HOME</Link></li>
            <li><Link to="/">ABOUT</Link></li>
            <li><Link to="/">CONTACT</Link></li>
          </>
        )}

        {isLoggedIn && role === "admin" && (
          <>
            {/* Admin Dashboard Links */}
             <li><Link to="/dashboard">Admin Home</Link></li>
            <li><Link to="/admin/users">Users</Link></li>
            <li><Link to="/AddTemplate">Templates</Link></li>
            <li><Link to="/admin/LatestpurchaseBook">Storybooks</Link></li>
            <li><Link to="/UpdateProfile">Update Profile</Link></li>
            <LogoutButton
              onLogout={() => {
                setLocalLogin(false);
                setIsLoggedIn(false);
              }}
            />
          </>
        )}

        {isLoggedIn && role !== "admin" && (
          <>
            {/* User Dashboard Links */}
            <li><Link to="/updateprofile">Update Profile</Link></li>
            <li><Link to="/mybook">My Book</Link></li>
            <LogoutButton
              onLogout={() => {
                setLocalLogin(false);
                setIsLoggedIn(false);
              }}
            />
          </>
        )}

        {!isLoggedIn && (
          <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
            <button
              onClick={() => setShowLogin(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Login
            </button>
            <button
              onClick={() => setShowSignup(true)}
              className="px-4 py-2 bg-green-600 text-white rounded"
            >
              Signup
            </button>
          </div>
        )}
      </ul>
    </div>
  );
};

export default Navbar;
