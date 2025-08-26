import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Common from "../../Utils/Common";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { GoogleOAuthProvider } from '@react-oauth/google';
import GoogleLoginButton from "./GoogleLoginButton";
import FacebookLoginButton from "./FacebookLoginButton";
import "react-toastify/dist/ReactToastify.css";
import "../../App.css";
import PopupWrapper from "../Universal/Popup";

const SignupPopup = ({ onClose }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isValidEmail = (email) => {
    const trimmedEmail = email.trim();

    if (/\s/.test(trimmedEmail)) {
      return false;
    }
    const emailRegex = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    return emailRegex.test(trimmedEmail);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();


    if (!formData.name.trim()) return toast.warning("Name is required!");
    if (!formData.email.trim()) return toast.warning("Email is required!");
    if (!isValidEmail(formData.email)) {
      return toast.warning("Enter a valid Email address.");
    }
    if (!formData.password.trim()) return toast.warning("Password is required!");

    setLoading(true);

    try {
      const result = await Common.callAPI("POST", {
        url: "api/register",
        data: formData,
      });

      if (!result.status) throw new Error(result.message || "Signup failed");

      const { token, ...userData } = result.data || {};

      if (token) {
        Cookies.set("token", token);
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));
      }
      onClose();
      toast.success("Sign Up successful!!");


    } catch (err) {
      toast.error(err.message || "Signup failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PopupWrapper onClose={onClose}>
      <h2 className="text-2xl font-bold mb-4 text-white text-center">Sign Up</h2>

      <form onSubmit={handleSubmit} className="login-form" noValidate>
        <label>Name:</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />

        <label>Email:</label>
        <input
          type="text"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />

        <label>Password:</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Signing up..." : "Sign Up"}
        </button>
      </form>
      <div className="social_class">
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
          <GoogleLoginButton onClose={onClose} />
        </GoogleOAuthProvider>

        <FacebookLoginButton onClose={onClose} />
      </div>
    </PopupWrapper>
  );
};

export default SignupPopup;
