import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Common from "../../Utils/Common";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function MyBook() {
  const navigate = useNavigate();
  const [details, setDetails] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchUserDetails = async () => {
    const token = Cookies.get("token");

    try {
      const res = await Common.callAPI("GET", {
        url: `api/getUserbooks?page=${page}`,
        token,
      });

      if (res?.status) {
        setDetails(res.data.books);
        setTotalPages(res.data.totalPages || 1);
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

    const modifiedHTML = html
      .replace(/{{name}}/g, book.name || "Child")
      .replace(/{{image}}/g, book.firstPage?.url || "");

    const blob = new Blob([modifiedHTML], { type: "text/html" });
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
    setLoading(true);
    fetchUserDetails();
  }, [page]);

const handlePrevious = () => {
  if (page > 1) setPage(prev => Math.max(1, prev - 1));
};


const handleNext = () => {
  if (page < totalPages) setPage(prev => Math.min(totalPages, prev + 1));
};

  return (
    <div className="p-6 bg-white shadow rounded">
      <h1 className="text-2xl font-bold mb-4">My Books</h1>

      {loading ? (
        <p>Loading...</p>
      ) : details.length === 0 ? (
        <p>No Book found.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 text-left">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 border">#</th>
                  <th className="px-4 py-2 border">Book Name</th>
                  <th className="px-4 py-2 border">Price</th>
                  <th className="px-4 py-2 border">Preview</th>
                  <th className="px-4 py-2 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {details.map((book, index) => (       
                  <tr key={book._id || index}>
                    <td className="px-4 py-2 border">{(page - 1) * 10 + index + 1}</td>
                    <td className="px-4 py-2 border">{book.storyId?.name}</td>
                    <td className="px-4 py-2 border">₹{book.storyId?.price}</td>
                    <td className="px-4 py-2 border">
                      {book.firstPage?.htmldata ? (
                        <div
                          className="w-[150px] h-[100px] overflow-hidden border rounded"
                          dangerouslySetInnerHTML={{
                            __html: book.firstPage.htmldata
                              .replace(/{{name}}/g, book.name || "Child")
                              .replace(/{{image}}/g, book.firstPage.url),
                          }}
                        />
                      ) : (
                        "N/A"
                      )}
                    </td>
                    <td className="px-4 py-2 border">
                      {book.isPaid === "true" ? (
                        <button
                          onClick={() => handleDownload(book)}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Download
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`/Buy/${book.storyId?._id}`)}
                          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          Purchase
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
        {totalPages > 1 && (
  <div className="mt-6 flex justify-center items-center gap-4">
    <button
      onClick={handlePrevious}
      disabled={page <= 1}
      className={`px-4 py-2 rounded ${
        page <= 1
          ? "bg-gray-300 cursor-not-allowed"
          : "bg-blue-500 text-white hover:bg-blue-600"
      }`}
    >
      Previous
    </button>

    <span style={{ color: "#fff" }}>
      Page {page} of {totalPages}
    </span>

    <button
      onClick={handleNext}
      disabled={page >= totalPages}
      className={`px-4 py-2 rounded ${
        page >= totalPages
          ? "bg-gray-300 cursor-not-allowed"
          : "bg-blue-500 text-white hover:bg-blue-600"
      }`}
    >
      Next
    </button>
  </div>
)}
        </>
      )}
    </div>
  );
}

export default MyBook;
