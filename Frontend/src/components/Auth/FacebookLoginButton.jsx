import Common from "../../Utils/Common";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import FacebookLogin from '@greatsumini/react-facebook-login';

const FacebookLoginButton = ({onClose,type}) => {

 const navigate = useNavigate();

    const handleSuccess = async (response) => {
        if (!response.accessToken) {
            toast.error("Facebook login failed!");
            return;
        }

        try {
            const result = await Common.callAPI("POST", {
                url: "api/socialLogin",
                data: { token: response.accessToken, type: 'facebook' },
            });

            if (!result.status) throw new Error(result.message || "Login failed");

            const { token, ...userData } = result.data || {};
            if (token) {
                Cookies.set("token", token);
                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(userData));
            }

            toast.success("Facebook login successful!");
            onClose()
            if (result?.data?.role === "admin") {
                navigate("/dashboard");
        }
        } catch (error) {
            console.error(error);
            toast.error("Login failed!");
        }
    };

    const handleFail = (error) => {
        console.log('Facebook login error:', error);
    };

    return (

        <FacebookLogin
            appId={import.meta.env.VITE_FACEBOOK_APP_ID}
            authType="reauthenticate"
            scope="public_profile,email"
            autoLoad={false}
            useRedirect={false}
            onSuccess={handleSuccess}
            onFail={handleFail}
            render={(renderProps) => (
                <button
                    onClick={renderProps.onClick}
                    style={{ display: 'flex', gap: '4px',alignItems:'center'}}
                >
                    <img
                        src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/facebook/facebook-original.svg"
                        alt="Facebook"
                        style={{ width: '20px' }} />
                      {type === "login" ? "Login with Facebook" : "Sign in with Facebook"}
                </button>
            )}
        />
    );
};
export default FacebookLoginButton;
