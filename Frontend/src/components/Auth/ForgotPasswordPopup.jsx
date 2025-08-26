import React, { useState } from "react";
import Common from "../../Utils/Common";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../App.css";
import PopupWrapper from "../Universal/Popup"; 

const ForgotPasswordPopup = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.warning("Email is required!");
      return;
    }

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!isValidEmail.test(email)) {
      toast.warning("Please enter a valid email address!");
      return;
    }

    setLoading(true);

    try {
      const result = await Common.callAPI("POST", {
        url: "api/forgotPassword",
        data: { email },
      });

      if (!result?.status) {
        throw new Error(result.message || "Something went wrong");
      }

      toast.success("Reset Password link sent successfully.");
      setEmail("");
      onClose(); 
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <PopupWrapper onClose={onClose}>
        <h2 className="text-2xl font-bold mb-4 text-center">Forgot Password</h2>
        <form onSubmit={handleSubmit}>
          <label className="block mb-2 font-medium">Email Address</label>
          <input
            type="email"
            className="border border-gray-300 rounded-md px-4 py-2 w-full mb-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
          />
          <br/>
          <br/>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 w-full rounded-md"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
    </PopupWrapper>
  );
};

export default ForgotPasswordPopup;





