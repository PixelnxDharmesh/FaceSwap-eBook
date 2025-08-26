import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import Cookies from "js-cookie";
import Common from "../../Utils/Common";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../App.css";

const PersonaliseStoryBook = () => {
  const { isLoggedIn, setIsLoggedIn, setShowLogin } = useOutletContext(); 
  const { id: storyId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    age: "",
    language: "English",
    image: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!Cookies.get("token"));
  }, [setIsLoggedIn]);

  // Auto-submit 
  useEffect(() => {
    if (justLoggedIn && isLoggedIn) {
      const allFilled =
        formData.name.trim() &&
        formData.gender &&
        formData.age &&
        formData.language &&
        formData.image;

      if (allFilled) {
        handleSubmit();
        setJustLoggedIn(false);
      }
    }
  }, [justLoggedIn, isLoggedIn, formData]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image") {
      const file = files[0];
      const invalidTypes = ["image/svg+xml", "image/gif"];

      if (file && invalidTypes.includes(file.type)) {
        toast.error("SVG and GIF images are not allowed!");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleGenderSelect = (gender) => {
    setFormData((prev) => ({ ...prev, gender }));
  };

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();

    if (submitting) return;
    setSubmitting(true);

    if (!isLoggedIn) {
      setJustLoggedIn(true);
      setShowLogin(true);
      setSubmitting(false);
      return;
    }

    if (!formData.image) {
      toast.warning("Please upload your child's image.");
      setSubmitting(false);
      return;
    }
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!formData?.name.trim() || !nameRegex.test(formData.name.trim())) {
      toast.warning("Please enter child's name.");
      setSubmitting(false);
      return;
    }
    if (!formData.gender) {
      toast.warning("Please select gender.");
      setSubmitting(false);
      return;
    }
    if (!formData.age) {
      toast.warning("Please select age.");
      setSubmitting(false);
      return;
    }
    if (!formData.language) {
      toast.warning("Please select language.");
      setSubmitting(false);
      return;
    }
    const form = new FormData();
    form.append("name", formData.name);
    form.append("gender", formData.gender);
    form.append("age", formData.age);
    form.append("language", formData.language);
    form.append("image", formData.image);
    form.append("storyId", storyId);

    const result = await Common.callAPI("POST", {
      url: "api/createBook",
      data: form,
      isFormData: true,
    });

    if (!result?.status) {
      toast.error("Failed to create book: " + result.message);
      setSubmitting(false);
      return;
    }

    navigate(`/previewbook/${storyId}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 relative">
      <h1 className="text-3xl font-bold mb-8">Personalize Story Book</h1>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block font-semibold mb-2">Upload Child's Image</label>
          <input
            type="file"
            name="image"
            accept="image/png, image/jpeg, image/jpg, image/webp"
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Child’s Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Gender</label>
          <div className="flex gap-4">
            {["male", "female"].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleGenderSelect(g)}
                className={`gender-btn ${formData.gender === g ? "active" : ""}`}
              >
                {g === "male" ? "Boy" : "Girl"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-2">Age</label>
          <input
            type="text"
            name="age"
            value={formData.age}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Language</label>
          <select
            name="language"
            value={formData.language}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Spanish">Spanish</option>
          </select>
        </div>

        <div style={{marginTop:'25px'}}>
          <button
            type="submit"
            disabled={submitting}
            className={`${submitting ? "bg-gray-400 cursor-not-allowed" : "bg-green-600"} text-white px-6 py-3 rounded w-full`}
          >
            {submitting ? "Creating Book..." : "Preview Your Storybook"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonaliseStoryBook;
