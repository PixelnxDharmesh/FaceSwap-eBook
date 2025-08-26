import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import Common from "../../Utils/Common";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const GoogleLoginButton = ({ onClose }) => {

  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse) => {
    try {
      const decoded = jwtDecode(credentialResponse.credential);
      console.log("User Info:", decoded);

      const result = await Common.callAPI("POST", {
        url: "api/socialLogin",
        data: { token: credentialResponse.credential,type:'google'},
      });

      if (!result.status) {
        toast.error(result.message || "Login failed");
        return;
      }

      const { token, ...userData } = result.data || {};

      if (token) {
        Cookies.set("token", token);
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));

        toast.success("Google Login successfully..");
        onClose()
        // setTimeout(() => {
        //   window.location.href = "/";
        // }, 1000);
        // onClose(); 

        if (result?.data?.role === "admin") {
          navigate("/dashboard");
        }
      } else {
        toast.error("Token missing in response.");
      }
    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Login failed. Please try again.");
    }
  };

  const handleError = () => {
    console.log("Login Failed");
    toast.error("Google Login Failed!");
  };

  return (
    <div>
      <GoogleLogin onSuccess={handleSuccess} onError={handleError} />
    </div>
  );
};

export default GoogleLoginButton;
