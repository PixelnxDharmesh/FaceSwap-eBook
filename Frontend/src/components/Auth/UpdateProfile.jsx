import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Common from "../../Utils/Common";
import PopupWrapper from "../Universal/Popup"; 

function UpdateProfile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.name) {
      setFormData((prev) => ({ ...prev, name: user.name ,email:user.email}));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) return toast.warning("Name is required!");
    if (!formData.password.trim()) return toast.warning("Password is required!");
    if (!formData.confirmPassword.trim()) return toast.warning("Confirm Password is required!");
    if (formData.password !== formData.confirmPassword)
      return toast.warning("Passwords do not match!");

    setLoading(true);

    try {
      const result = await Common.callAPI("POST", {
        url: "api/updateProfile",
        data: formData,
      });

      if (!result.status) throw new Error(result.message || "Update failed");

      toast.success("Profile updated successfully!");

      const storedUser = JSON.parse(localStorage.getItem("user"));
      localStorage.setItem("user", JSON.stringify({ ...storedUser, name: formData.name}));

      navigate("/");
    } catch (err) {
      toast.error(err.message || "Update failed!");
    } finally {
      setLoading(false);
    }
  };                                        

  return (
    <PopupWrapper onClose={() => navigate(-1)}>
      <h2 className="text-2xl font-bold mb-4 text-center text-white">Update Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block mb-1 font-medium text-white">Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            type="text"
            className="w-full p-2 border rounded"
            required
            autoComplete="name"
          />
        </div>
        <div>
             <label className="block text-sm font-medium">Email (read-only)</label>
            <input
              type="email"
              value={formData.email}
              disabled
              style={{ color: '#ffff' }}
            />
        </div>

        <div>
          <label className="block mb-1 font-medium text-white">Password</label>
          <input
            name="password"
            value={formData.password}
            onChange={handleChange}
            type="password"
            className="w-full p-2 border rounded"
            required
            autoComplete="new-password"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium text-white">Confirm Password</label>
          <input
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            type="password"
            className="w-full p-2 border rounded"
            required
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </form>
    </PopupWrapper>
  );
}

export default UpdateProfile;













