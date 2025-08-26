import React, { useEffect, useState } from 'react'
import { useParams,useNavigate } from "react-router-dom";

function PreviewBook() {

  const { id } = useParams();
  const navigate = useNavigate();

  const handlePurchaseClick = () => {
    navigate(`/buy/${id}`);
  };

  return (
    <div className="preview-book">
      <h2>Preview Book</h2>
      <p>Book ID: {id}</p>
      <p>This is where the book preview will be displayed.</p>
      {/* Later you can fetch preview by this ID */}
      <button onClick={handlePurchaseClick}>Purchase Book</button>
    </div>
  );
}

export default PreviewBook;
