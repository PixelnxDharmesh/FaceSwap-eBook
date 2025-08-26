import Cookies from "js-cookie";

const Common = {};

Common.callAPI = async (
  method = "GET",
  { url, data = {}, headers = {}, isFormData = false } = {}
) => {
  const baseURL = import.meta.env.VITE_APIURL; 
  let finalUrl = `${baseURL}/${url}`;
  const token = Cookies.get("token");

  const options = {
    method,
    headers: {
      Accept: "application/json",
      ...headers,
    },
  };

  if (token) {
    options.headers["Authorization"] = `Bearer ${token}`;
  }

  if (method === "GET" && Object.keys(data).length) {
    const query = new URLSearchParams(data).toString();
    finalUrl += `?${query}`;
  } else if (method !== "GET") {
    if (isFormData) {
      options.body = data;
    } else {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(data);
    }
  }

  try {
    const response = await fetch(finalUrl, options);
    const result = await response.json();

    if (result.message === "InvalidToken") {
      Cookies.remove("token");
      window.location.href = "/login";
      return null;
    }

    return result;
  } catch (err) {
    console.error("API error:", err);
    return { status: false, message: err.message };
  }
};

export default Common;





