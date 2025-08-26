import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Common from "../../Utils/Common";

const PersonaliseBook = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [templateData, setTemplateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    if (!id) {
      setError("Template ID is missing.");
      setLoading(false);
      return;
    }

    const fetchTemplatesById = async (templateId) => {
      try {
        const response = await Common.callAPI("GET", {
          url: `api/getTemplatesbyId/${templateId}`,
        });

        if (!response?.status || !response.data) {
          throw new Error("Invalid API response");
        }

        const data = response.data;
        const updatedPages = (data.pages || []).map((page) => ({
          ...page,
          htmldata: page.htmldata
            ?.replace(/{{image}}/g, page.url)
            .replace(/{{name}}/g, 'demo'),
        }));

        setTemplateData({ ...data, pages: updatedPages });
      } catch (err) {
        console.error("API Error:", err);
        setError(err.message || "Failed to load template data");
      } finally {
        setLoading(false);
      }
    };

    fetchTemplatesById(id);
  }, [id]);

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <div className="error" style={{ color: "red" }}>{error}</div>;
  if (!templateData) return <div>No template data found</div>;

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>

      <h2>Template Details</h2>

      <div style={{ marginBottom: "20px" }}>
        <p><strong>Name:</strong> {templateData.name}</p>
        <p><strong>Price:</strong> ₹{templateData.price}</p>
        <p><strong>Number of Pages:</strong> {templateData.pages?.length || 0}</p>
      </div>

      <div style={{ marginBottom: "20px" }}>
        {templateData.Images?.length > 0 ? (
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {/* You can map and show images if needed */}
          </div>
        ) : (
          <p>No images available</p>
        )}
      </div>

      <div>
        <button
          style={{
            backgroundColor: "#f1c40f",
            color: "black",
            padding: "10px 20px",
            borderRadius: "6px",
            marginBottom: "20px",
          }}
          onClick={() => navigate(`/PersonaliseStoryBook/${id}`)}
        >
          Personalise Story Book
        </button>

        <h2>All Pages</h2>
        {templateData.pages?.length > 0 ? (
          <div style={{ gap: "20px" }}>
            {templateData.pages.map((page, index) => (
              <div
                key={page._id || index}
                style={{
                  padding: "15px",
                  marginBottom: "20px",
                  margin: "0 auto",
                  display: 'flex',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <h3>Page {index + 1}</h3>
                {page.htmldata && (
                  <div dangerouslySetInnerHTML={{ __html: page.htmldata }} />
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>No pages available</p>
        )}
      </div>
    </div>
  );
};

export default PersonaliseBook;



