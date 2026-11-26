
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// Fetch CSRF token before protected POST/PATCH/DELETE requests.
export const getCSRFToken = async () => {
  const response = await api.get("/auth/csrf/");
  return response.data.csrfToken;
};

// Add CSRF token to a write request.
export const secureRequest = async (method, url, data = null) => {
  const csrfToken = await getCSRFToken();

  return api({
    method,
    url,
    data,
    headers: {
      "X-CSRFToken": csrfToken,
    },
  });
};

export default api;
