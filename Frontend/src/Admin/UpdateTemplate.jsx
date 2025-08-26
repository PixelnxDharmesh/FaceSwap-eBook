import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Common from "../Utils/Common";
import Cookies from "js-cookie";

const UpdateTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    templateId: id,
    name: "",
    description: "",
    age: "",
    language: "English",
    gender: "",
    genre: "",
    price: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchTemplateById = async () => {
    try {
      const res = await Common.callAPI("GET", {
        url: `api/getTemplatesbyId/${id}`,
      });

      if (res?.status) {
        setFormData((prev) => ({
          ...prev,
          ...res.data,
          templateId: res.data._id,
        }));
      } else {
        toast.error(res.message || "Failed to fetch template");
      }
    } catch (err) {
      toast.error("Error fetching template data");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await Common.callAPI("PUT", {
      url: "api/UpdateTemplate",
      data: formData,
    });

    if (res?.status) {
      toast.success("Template updated successfully");
      navigate("/AddTemplate");
    } else {
      toast.error("Please Select valid input fields");
    }
  };

  useEffect(() => {
    fetchTemplateById();
  }, []);

  return (
    <div className="popup-overlay">
      <div className="popup-container w-[90%] max-w-md p-6 bg-white rounded shadow-lg relative">
        <button
          className="popup-close-btn absolute top-2 right-3 text-xl"
          onClick={() => navigate("/AddTemplate")}
        >
          ✕
        </button>
        <h2 className="text-lg font-semibold mb-4 text-center">Update Template</h2>

        <form onSubmit={handleSubmit}>
          {[
            { label: "Name", field: "name" },
            { label: "Description", field: "description" },
            { label: "Age", field: "age" },
            { label: "Genre", field: "genre" },
            { label: "Price", field: "price" },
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
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 mt-4 rounded w-full"
          >
            Update Template
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateTemplate;
