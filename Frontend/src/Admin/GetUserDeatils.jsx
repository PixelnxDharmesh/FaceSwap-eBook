import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Cookies from "js-cookie";
import Common from "../Utils/Common";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function GetUserDeatils() {
  const { state } = useLocation();
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUserDetails = async () => {
    const token = Cookies.get("token");

    try {
      const res = await Common.callAPI("GET", {
        url: "api/getUserbooks",
        token,
        data: {
          userId: state?.userId,
        },
      });

      if (res?.status) {
        setDetails(res?.data?.books);
      } else {
        toast.error(res.message || "Failed to fetch user books");
      }
    } catch (err) {
      toast.error("Error fetching user book details");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (book) => {
    const html = book.firstPage?.htmldata;
    const fileName = book.storyId?.name || "storybook";

    if (!html) {
      toast.error("No HTML data available");
      return;
    }

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${fileName.replace(/\s+/g, "_")}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (state?.userId) {
      fetchUserDetails();
    } else {
      toast.error("No userId provided");
    }
  }, []);

  return (
    <div className="p-6 bg-white shadow rounded">
      <h2 className="admin-text">User Story Books</h2>

      {loading ? (
        <p className="admin-text">Loading...</p>
      ) : details.length === 0 ? (
        <p className="admin-text"> No stories found for this user.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {details.map((book, idx) => (
            <div key={idx} className="border rounded p-4 shadow">
              <p className="admin-text"><strong>Book Name:</strong> {book.storyId?.name}</p>
              <p className="admin-text"><strong>Price:</strong> ₹{book.storyId?.price}</p>

              {/*  HTML Preview from htmldata */}
              {book.firstPage?.htmldata && (
                <div
                  style={{justifyContent:'center',display:'flex'}}
                  dangerouslySetInnerHTML={{
                    __html: book.firstPage.htmldata.replace(/{{name}}/g, book.name || "Child").replace(/{{image}}/g, book.firstPage.url),
                  }}
                />
              )}

              <div className="mt-4">
                {book.isPaid === "true" ? (
                  <button
                    onClick={() => handleDownload(book)}
                        style={{marginTop:'20px'}}
                  >
                    Download
                  </button>
                ) : (
                  <button style={{marginTop:'20px'}}>
                    Unpaid
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GetUserDeatils;








