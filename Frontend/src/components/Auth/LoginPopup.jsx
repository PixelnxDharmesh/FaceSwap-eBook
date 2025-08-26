import React, { useState } from "react";
import Common from "../../Utils/Common";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../App.css";
import ForgotPasswordPopup from "./ForgotPasswordPopup"; 
import { GoogleOAuthProvider } from "@react-oauth/google";
import GoogleLoginButton from "./GoogleLoginButton";
import SignupPopup from "./SignupPopup";
import FacebookLoginButton from "./FacebookLoginButton";
import { useNavigate } from "react-router-dom";
import PopupWrapper from "../Universal/Popup"; 

const LoginPopup = ({ onClose }) => {
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false); 
  const [showSignup, setShowSignup] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };                                    

  const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.email.trim()) return toast.warning("Email is required!");
  if (!isValidEmail(formData.email.trim())) return toast.warning("Enter a valid email!");
  if (!formData.password.trim()) return toast.warning("Password is required!");

  setLoading(true);
  try {
    const result = await Common.callAPI("POST", {
      url: "api/login",
      data: formData,
    });

    if (!result?.status) throw new Error(result?.message || "Invalid email or password");

    const { token, ...userData } = result.data || {};

    Cookies.set("token", token);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify({ ...userData }));

    toast.success("Login successful!");
    onClose(); 

    if (result?.data?.role === "admin") {
      navigate("/dashboard");
    } 

  } catch (err) {
    toast.error(err.message || "Login failed.");
  } finally {
    setLoading(false);
  }
};


  return (
  <>
      <PopupWrapper onClose={onClose}>
        <h2 className="text-2xl font-bold mb-4 text-white text-center">Login</h2>

        <form onSubmit={handleSubmit} className="login-form space-y-3" noValidate>
          <div>
            <label className="block mb-1 text-white">Email:</label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              className="w-full p-2 border rounded"
            />  
          </div>

          <div>
            <label className="block mb-1 text-white">Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              className="w-full p-2 border rounded"
            />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
            {loading ? "Logging in..." : "Login"}
          </button>

          <div className="mt-2 text-right">
            <button
              type="button"
              className="text-blue-400 hover:underline text-sm bg-transparent"
              onClick={() => setShowForgot(true)}
            >
              Forgot Password?
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowSignup(true)}
              className="mt-2 text-sm text-green-400 hover:underline bg-transparent"
            >
              Don't have an account? Sign up
            </button>
          </div>
        </form>

        <div className="social_class mt-4">
          <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <GoogleLoginButton onClose={onClose} />
          </GoogleOAuthProvider>

          <FacebookLoginButton onClose={onClose} type={'login'} />
        </div>
      </PopupWrapper>

      {showSignup && (
        <SignupPopup
          onClose={() => {
            setShowSignup(false); 
            onClose();            
          }}
        />
      )}
      {showForgot && (
        <ForgotPasswordPopup onClose={() => setShowForgot(false)} />
      )}
    </>
  );
};

export default LoginPopup;



