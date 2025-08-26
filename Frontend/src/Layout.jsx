import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./components/Universal/Navbar";
import Cookies from "js-cookie";
import LoginPopup from "./components/Auth/LoginPopup";
import SignupPopup from "./components/Auth/SignupPopup";

const Layout = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(!!Cookies.get("token"));
    const [showLogin, setShowLogin] = useState(false);
    const [showSignup, setShowSignup] = useState(false);

    useEffect(() => {
        setIsLoggedIn(!!Cookies.get("token"));
    }, []);

    return (
        <>
            <Navbar
                showLogin={showLogin}
                setShowLogin={setShowLogin}
                showSignup={showSignup}
                setShowSignup={setShowSignup}
                setIsLoggedIn={setIsLoggedIn}
            />
            {showLogin && (
                <LoginPopup
                    onClose={() => {
                        setShowLogin(false);
                        setIsLoggedIn(!!Cookies.get("token"));
                    }}
                />
            )}
            {showSignup && (
                <SignupPopup
                    onClose={() => {
                        setShowSignup(false);
                        setIsLoggedIn(!!Cookies.get("token"));
                    }}
                />
            )}

            <Outlet context={{ isLoggedIn, setIsLoggedIn, setShowLogin }}/>
        </>
    );
};

export default Layout;
