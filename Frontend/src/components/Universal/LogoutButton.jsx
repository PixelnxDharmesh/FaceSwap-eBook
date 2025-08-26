import React from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const LogoutButton = ({ onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    Cookies.remove("token", { path: "/" }); 
    localStorage.removeItem("user");         

    const check = Cookies.get("token");
    console.log("After cookie removal:", check); 

    if (onLogout) onLogout();

    navigate("/");
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 bg-red-600 text-white rounded"
    >
      Logout
    </button>
  );
};

export default LogoutButton;



