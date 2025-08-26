import React from "react";

const PopupWrapper = ({ children, onClose }) => {
  return (
    <div className="popup-overlay">
      <div className="popup-container max-w-md w-full bg-white p-6 rounded shadow relative">
        <button
          className="absolute top-2 right-3 text-xl font-bold popup-close-btn"
          onClick={onClose}
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
};

export default PopupWrapper;
