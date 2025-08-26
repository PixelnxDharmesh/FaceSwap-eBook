import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "../App.css";
import Common from "../Utils/Common";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";

const AddTemplate = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    age: "",
    language: "English",
    gender: "",
    genre: "",
    price: "",
  });

  const [templateList, setTemplateList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [deleteTemplateId, setDeleteTemplateId] = useState(null);
  const [loading, setLoading] = useState(true);


  const navigate = useNavigate();
  const token = Cookies.get("token");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchTemplates = async (page = 1, limitValue = limit) => {
    try {
      const res = await Common.callAPI("GET", {
        url: `api/getAdminTemplate?page=${page}&limit=${limitValue}`,
        token,
      });

      if (res?.status) {
        setTemplateList(res.data.data);
        setTotalPages(res.data.totalPages);
        setCurrentPage(res.data.page);
      } else {
        toast.error(res?.message || "Failed to fetch templates");
      }
    } catch (error) {
      toast.error("Something went wrong fetching templates.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Please login first.");
      return;
    }

    const form = new FormData();
    Object.keys(formData).forEach((key) => {
      form.append(key, formData[key]);
    });

    try {
      const result = await Common.callAPI("POST", {
        url: "api/addTemplate",
        data: form,
        isFormData: true,
        token,
      });

      if (!result.status) {
        toast.error("Template already exists or please select a valid input field..");
      } else {
        toast.success("Template added successfully!");
        setFormData({
          name: "",
          description: "",
          age: "",
          language: "English",
          gender: "",
          genre: "",
          price: "",
        });
        setShowAddPopup(false);
        fetchTemplates(currentPage);
      }
    } catch (error) {
      toast.error("Failed to submit template");
    }
  };

  const TemplateVisibilityToggle = async (id, isHidden) => {
    try {
      const res = await Common.callAPI("POST", {
        url: "api/hidetemplates",
        data: {
          id,
          status: !isHidden, // this flips the isHidden status
        },
        token,
      });

      if (res?.status) {
        toast.success(res.message);
        setTemplateList((prevList) =>
          prevList.map((template) =>
            template._id === id
              ? { ...template, isHidden: !isHidden }
              : template
          )
        );
      } else {
        toast.error("Failed to update template visibility.");
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  useEffect(() => {
    setLoading(true)
    fetchTemplates(currentPage, limit);
  }, [currentPage, limit]);

  return (
    <div className="max-w-5xl mx-auto p-4">


      <div className="mb-6">
        <button
          onClick={() => setShowAddPopup(true)}
          style={{marginTop:'50px'}}
        >
          + Add New Template
        </button>
      </div>

      {showAddPopup && (
        <div className="popup-overlay">
          <div className="popup-container w-[90%] max-w-md p-6 bg-white rounded shadow-lg relative">
            <button
              className="popup-close-btn absolute top-2 right-3 text-xl"
              onClick={() => setShowAddPopup(false)}
            >
              ✕
            </button>
            <h2 className="text-lg font-semibold mb-4 text-center">Add New Template</h2>

            <form onSubmit={handleSubmit}>
              {[
                { label: "Name", field: "name" },
                { label: "Description", field: "description" },
                { label: "Age", field: "age" },
                { label: "Price", field: "price" },
                { label: "Genre", field: "genre" },
                { label: "Language", field: "language", type: "select-language" },
                { label: "Gender", field: "gender", type: "select-gender" },
              ].map(({ label, field, type }) => (
                <div key={field} className="mb-3">
                  <label className="block text-sm font-medium">{label}</label>

                  {type === "select-gender" ? (
                    <select
                      name={field}
                      value={formData[field]}
                      onChange={handleChange}
                      className="w-full border px-3 py-2 rounded"
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  ) : type === "select-language" ? (
                    <select
                      name={field}
                      value={formData[field]}
                      onChange={handleChange}
                      className="w-full border px-3 py-2 rounded"
                      required
                    >
                      <option value="">Select Language</option>
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      name={field}
                      value={formData[field]}
                      onChange={handleChange}
                      className="w-full border px-3 py-2 rounded"
                      required
                    />
                  )}
                </div>
              ))}



              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 mt-4 rounded w-full"
              >
                Add Template
              </button>
            </form>
          </div>
        </div>
      )}
      <br />
      <div className="flex justify-end mb-4">
        <label className="mr-2">Templates per page:</label>
        <select
          value={limit}
          onChange={(e) => {
            const newLimit = parseInt(e.target.value);
            setLimit(newLimit);
            setCurrentPage(1);
            fetchTemplates(1, newLimit);
          }}
          className="border px-2 py-1 rounded"
        >
          {[10, 20, 50].map((num) => (
            <option key={num} value={num}>
              {num}
            </option>
          ))}
        </select>
      </div>

      <h2 className="text-lg font-semibold mb-4">All Templates</h2>

      {loading ? (
  <div className="text-center text-white py-6">Loading templates...</div>
) : templateList.length === 0 ? (
  <div className="text-center text-white py-6">No templates available</div>
) : (
  <>
  <div style={{justifyContent:'center',display:'flex'}}>
  <table className="min-w-full bg-white rounded shadow">
        <thead>
          <tr className="bg-gray-100 text-sm text-left">
            <th className="px-4 py-2 border">Name</th>
            <th className="px-4 py-2 border">Description</th>
            <th className="px-4 py-2 border">Age</th>
            <th className="px-4 py-2 border">Language</th>
            <th className="px-4 py-2 border">Gender</th>
            <th className="px-4 py-2 border">Genre</th>
            <th className="px-4 py-2 border">Price (₹)</th>
            <th className="px-4 py-2 border">Pages</th>
            <th className="px-4 py-2 border text-center">Actions</th>
            <th className="px-4 py-2 border text-center">Visible</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {templateList.map((template) => (
            <tr key={template._id} className="border-b">
              <td className="px-4 py-2 border">{template.name}</td>
              <td className="px-4 py-2 border">{template.description}</td>
              <td className="px-4 py-2 border">{template.age}</td>
              <td className="px-4 py-2 border">{template.language}</td>
              <td className="px-4 py-2 border">{template.gender}</td>
              <td className="px-4 py-2 border">{template.genre}</td>
              <td className="px-4 py-2 border">₹{template.price}</td>
              <td className="px-4 py-2 border">{template.numberOfPages}</td>
              <td className="px-4 py-2 border text-center">

                <div style={{ justifyContent: 'center', display: 'flex', gap: '8px' }}>
                  <button
                    title="Add Pages"
                    onClick={() => navigate(`/AddTemplatePages/${template._id}`)}
                    className="bg-green-600 text-white px-2 py-1 text-xs rounded flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ height: '16px', width: '16px' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>

                  <button
                    title="Edit Template"
                    onClick={() => navigate(`/UpdateTemplate/${template._id}`)}
                    className="bg-yellow-500 text-white px-2 py-1 text-xs rounded flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ height: '16px', width: '16px' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5h7a2 2 0 012 2v12a2 2 0 01-2 2h-7l-5-5V7a2 2 0 012-2z" />
                    </svg>
                  </button>

                  <button
                    title="Delete Template"
                    onClick={() => setDeleteTemplateId(template._id)}
                    // onClick={() => handleDelete(template._id)}
                    className="bg-red-600 text-white px-2 py-1 text-xs rounded flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ height: '16px', width: '16px' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3m-4 0h14" />
                    </svg>
                  </button>
                </div>
              </td>
              <td className="px-4 py-2 border text-center">
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={!template.isHidden} // show toggle as ON if not hidden
                    onChange={() => TemplateVisibilityToggle(template._id, template.isHidden)}
                  />
                  <span className="slider round"></span>
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
  </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-6">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-green-500 text-white px-4 py-1 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-white">
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="bg-green-500 text-white px-4 py-1 rounded disabled:opacity-50"
              >
                Next
              </button>

            </div>
          )}
        </>

      )}

      {deleteTemplateId && (
        <div className="popup-overlay">
          <div className="popup-container w-[90%] max-w-sm p-5 bg-white rounded shadow-lg text-center">
            <h2 className="text-lg font-bold mb-3">Confirm Deletion</h2>
            <p className="mb-4">Are you sure you want to delete this Template?</p>
            <div style={{ justifyContent: 'center', display: 'flex', gap: '10px' }}>
              <button
                onClick={async () => {
                  // const token = Cookies.get("token");
                  const res = await Common.callAPI("DELETE", {
                    url: "api/deleteTemplate",
                    data: { id: deleteTemplateId },
                    token,
                  });
                  if (res?.status) {
                    toast.success("Template deleted successfully..");
                    fetchTemplates(currentPage, limit);
                  } else {
                    toast.error("Failed to delete template...");
                  }
                  setDeleteTemplateId(null);
                }}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteTemplateId(null)}
                className="bg-gray-300 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>



  );
};

export default AddTemplate;





