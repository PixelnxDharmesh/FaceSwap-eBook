import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";
import Common from "../../Utils/Common";

function Homepage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [viewAll, setViewAll] = useState(false);
  const [initialTemplates, setInitialTemplates] = useState([]);

  const observer = useRef();

    useEffect(() => {
    const storedUser = localStorage.getItem("user");
    let user = null;
    if (storedUser) {
      try {
        user = JSON.parse(storedUser);
      } catch (error) {
        // localStorage.removeItem("user");
      }
    }

    if (user?.role === "admin") {
      navigate("/dashboard"); 
    }else{
       navigate("/"); 
    }
  }, [navigate]);

  const fetchTemplates = async (pageNum = 1) => {
    setLoading(true);
    const result = await Common.callAPI("GET", {
      url: "api/getTemplate",
      data: { page: pageNum, limit: 5 },
    });

    if (result?.status) {
      const newTemplates = result.data?.data || [];
      setTemplates((prev) => [...prev, ...newTemplates]);
      setHasMore(newTemplates.length === 5);
    }

    setLoading(false);
  };

  useEffect(() => {
    const fetchInitialTemplates = async () => {
      setLoading(true);
      const result = await Common.callAPI("GET", {
        url: "api/getTemplate",
        data: { page: 1, limit: 5 },
      });

      if (result?.status) {
        setInitialTemplates(result.data?.data || []);
      }

      setLoading(false);
    };

    if (!viewAll) {
      fetchInitialTemplates();
    }
  }, [viewAll]);

  const lastTemplateRef = useCallback(
    (node) => {
      if (loading || !hasMore || !viewAll) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore, viewAll]
  );

  useEffect(() => {
    if (viewAll) fetchTemplates(page);
  }, [page, viewAll]);

  const handleViewAll = async () => {
    setViewAll(true);
    setPage(1);
    setTemplates([]); // reset previous
  };

  return (
    <div
      className="homepage"
      style={{
        padding: "20px",
        minHeight: "100vh",
        color: "#fff",
      }}
    >

      <h1>Welcome to the E-Book Story App</h1>
      <p>Your journey into the world of stories begins here.</p>
      <p>Explore, read, and enjoy a vast collection of e-books.</p>
      <p>Happy reading!</p>

 

      <div className="mt-10">
        <h2>Available Templates:</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}

        <div>
          {(viewAll ? templates : initialTemplates).map((template, index) => {
            const filledHtml = template.htmldata
              ?.replace(/{{image}}/g, template.url)
              ?.replace(/{{name}}/g, 'demo');

            const isLast = index === (viewAll ? templates.length : initialTemplates.length) - 1;

            return (
              <div
                key={template._id || index}
                ref={viewAll && isLast ? lastTemplateRef : null}
                style={{
           
                  padding: "10px",

                  color: "#000",
                  marginBottom: "20px",
                  margin: "0 auto",
                  display: 'flex',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <div dangerouslySetInnerHTML={{ __html: filledHtml }} />
                <button
                  style={{
                    backgroundColor: "#f1c40f",
                    padding: "10px 20px",
                    marginTop: "10px",
                    color:'black'
                  }}
                  onClick={() =>  navigate(`/PersonaliseBook/${template._id}`)}
                >
                  Personalized Book
                </button>
              </div>
              
            );
          })}
          
        </div>
     {!viewAll && initialTemplates.length >= 5 && (
        <div className="text-center my-4">
          <button
            onClick={handleViewAll}
            style={{
              backgroundColor: "#ffc107",
              color: "#000",
              padding: "10px 20px",
              fontWeight: "bold",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            View All Templates
          </button>
        </div>
      )}

        {loading && <p style={{ marginTop: "20px" }}>Loading templates...</p>}
        {!hasMore && !loading && !viewAll && (
          <p style={{ textAlign: "center", marginTop: "30px", color: "#aaa" }}>
            🎉 You've reached the end.
          </p>
        )}
      </div>
    </div>
  );
}

export default Homepage;
