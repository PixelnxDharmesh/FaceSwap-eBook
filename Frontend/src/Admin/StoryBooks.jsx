import React, { useEffect, useState } from "react";
import Common from "../Utils/Common";

function StoryBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchBooks(page);
  }, [page]);

  const fetchBooks = async (pageNumber = 1) => {
    setLoading(true);
    const res = await Common.callAPI("GET", {
      url: `api/getLatestbooks?page=${pageNumber}`,
    });

    if (res?.status && res.data) {
      setBooks(res.data.fullLatestBooks);
      setTotalPages(res.data.totalPages);
    }
    setLoading(false);
  };

  const handlePrevious = () => {
    if (page > 1) setPage(prev => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    if (page < totalPages) setPage(prev => Math.min(totalPages, prev + 1));
  };

  const handleDownload = (book) => {
    const html = book.firstPage?.htmldata;
    const fileName = book.storyId?.name || book.bookName || "storybook";

    if (!html) {
      alert("No HTML data available");
      return;
    }

    const modifiedHTML = html
      .replace(/{{name}}/g, book.user?.name || "Child")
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

  if (loading) {
    return <p className="p-6 text-center">Loading...</p>;
  }

  return (
    <div className="p-6 min-h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-6">Latest Purchased Books</h1>

      {books.length === 0 ? (
        <p>No books found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300 shadow">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="py-2 px-4 border-b">#</th>
                <th className="py-2 px-4 border-b">Book Name</th>
                <th className="py-2 px-4 border-b">Price</th>
                <th className="py-2 px-4 border-b">User</th>
                <th className="py-2 px-4 border-b">Email</th>
                <th className="py-2 px-4 border-b">Preview</th>
                <th className="py-2 px-4 border-b">Download</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book, index) => {
                const previewHTML = book.firstPage?.htmldata
                  ?.replace(/{{name}}/g, book.user?.name || "Child")
                  ?.replace(/{{image}}/g, book.firstPage?.url || "");

                return (
                  <tr key={book._id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b">{(page - 1) * 20 + index + 1}</td>
                    <td className="py-2 px-4 border-b">{book.bookName}</td>
                    <td className="py-2 px-4 border-b">₹{book.price}</td>
                    <td className="py-2 px-4 border-b">{book.user?.name}</td>
                    <td className="py-2 px-4 border-b">{book.user?.email}</td>
                    <td className="py-2 px-4 border-b">
                      <div className="border rounded overflow-hidden w-[150px] h-[150px] bg-white">
                        <iframe
                          srcDoc={previewHTML}
                          className="w-full h-full border-none"
                          title={`preview-${book._id}`}
                        />
                      </div>
                    </td>
                    <td className="py-2 px-4 border-b">
                      <button
                        onClick={() => handleDownload(book)}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center items-center gap-4">
              <button
                onClick={handlePrevious}
                disabled={page <= 1}
                className={`px-4 py-2 rounded ${page <= 1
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
                className={`px-4 py-2 rounded ${page >= totalPages
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StoryBooks;

