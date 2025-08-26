import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Common from "../Utils/Common";
import { toast } from "react-toastify";

const UpdateTemplatePage = () => {
  const { id } = useParams();
  const [text, setText] = useState("");
  const [htmldata, setHtmlData] = useState(null);
  const [url, setUrl] = useState(null);
  const [isFace, setIsFace] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTemplateById = async () => {
      try {
        const res = await Common.callAPI("GET", {
          url: `api/getTemplatePagebyId/${id}`,
        });


        if (res?.status && res.data) {
          setText(res.data.text || "");
          setIsFace(!!res.data.isFace);
          // setUrl(res.data?.url)

        } else {
          toast.error(res?.message || "Failed to load data");
        }
      } catch (err) {
        toast.error("Error fetching page data");
      }
    };

    fetchTemplateById();
  }, [id]);

  const handleSubmit = async () => {
    if (!id) {
      toast.error("Page ID is required");
      return;
    }

    const formData = new FormData();
    formData.append("id", id);
    formData.append("isFace", isFace);
    formData.append("text", text);
    if (htmldata) formData.append("htmldata", htmldata);
    if (url) formData.append("url", url);

    setLoading(true);
    try {
      const res = await Common.callAPI("POST", {
        url: "api/UpdateTemplatePage",
        data: formData,
        isFormData: true,
      });

      if (res?.status) {
        toast.success("Page updated successfully!");
        window.history.back()
      } else {
        toast.error(res?.message || "Update failed");
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="popup-overlay">
      <div className="popup-container w-[90%] max-w-md p-6 bg-white rounded shadow-lg relative">
        <button
          className="popup-close-btn absolute top-2 right-3 text-xl"
          onClick={() => window.history.back()}
        >
          ✕
        </button>

        <h2 className="text-lg font-semibold mb-4 text-center">Update Template Page</h2>


        <label className="block mb-2">HTML File:</label>
        <input
          type="file"
          accept=".html"
          onChange={(e) => setHtmlData(e.target.files[0])}
          className="mb-4"
        />

        <label className="block mb-2">Image File:</label>
        {/* <img src={url}/> */}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setUrl(e.target.files[0])}
          className="mb-4"
        />

        <label className="block mb-2">Is Face Page:</label>
        <select
          value={isFace}
          onChange={(e) => setIsFace(e.target.value === "true")}
          className="w-full p-2 border rounded mb-4"
        >
          <option value="false">No</option>
          <option value="true">Yes</option>
        </select>

        <button
          onClick={handleSubmit}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-full"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Page"}
        </button>
      </div>
    </div>
  );

};

export default UpdateTemplatePage;

