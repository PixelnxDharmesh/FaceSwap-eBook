import React, { useState } from "react";
import { useLocation, useOutletContext, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Common from "../../Utils/Common";

const ResetPassword = () => {

    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get("token");
    const navigate = useNavigate();
    const { setShowLogin } = useOutletContext();
    
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!password || !confirmPassword) {
            toast.error("Please fill in both fields.");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        try {
            const res = await Common.callAPI("POST", {
                url: "api/resetPassword",
                data: { token, password }
            });

            if (res?.status) {
                toast.success("Password Changed Successfully.Please Login again!!");
                setShowLogin(true);
                navigate("/");

            } else {
                toast.error("Failed to Change Password..");
            }
        } catch (err) {
            toast.error("Failed to Change Password..");
        }
    };

    return (
        <div style={{ maxWidth: "400px", margin: "50px auto" }}>
            <h2>Reset Password</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "15px" }}>
                    <label>New Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ width: "100%", padding: "8px" }}
                    />
                </div>

                <div style={{ marginBottom: "15px" }}>
                    <label>Confirm Password</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        style={{ width: "100%", padding: "8px" }}
                    />
                </div>

                <button type="submit" style={{ padding: "10px 20px" }}>
                    Reset Password
                </button>
            </form>
        </div>
    );
};

export default ResetPassword;
