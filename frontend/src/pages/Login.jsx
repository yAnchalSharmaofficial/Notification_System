
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getCSRFToken } from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const csrfToken = await getCSRFToken();

      await api.post(
        "/auth/login/",
        { username, password },
        {
          headers: {
            "X-CSRFToken": csrfToken,
          },
        }
      );

      // Verify that the logged-in user is an admin.
      const meResponse = await api.get("/auth/me/");

      // Get the logged-in Django user's ID.
      const userId = meResponse.data.id;

      // Link the Django user with OneSignal.
      if (userId) {
        try{
            await new Promise((resolve, reject) => {
            window.OneSignalDeferred = window.OneSignalDeferred || [];

            window.OneSignalDeferred.push(async function (OneSignal) {
              try {
                await OneSignal.login(`user_${userId}`);
                resolve();
              } catch (error) {
                reject(error);
              }
            });
          });
        } catch (e) {
          console.error("OneSignal login failed:", e);
        }        
      }

    navigate("/dashboard");
    } catch (err) {
      if (err.response?.status === 403) {
        setError("Admin access required. Please use an admin account.");
      } else if (err.response?.status === 401) {
        setError("Invalid username or password.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to login. Please check your credentials and try again."
        );
      }

      // Clear a session if login succeeded but admin verification failed.
      if (err.response?.status === 403) {
        try {
          const token = await getCSRFToken();
          await api.post("/auth/logout/", {}, {
            headers: { "X-CSRFToken": token },
          });
        } catch {
          // Keep the original login error visible.
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>

      <div className="login-shell">
        <section className="login-brand-panel">
          <div className="brand-logo">
            <span className="brand-logo-icon">N</span>
            <span>NotifyFlow</span>
          </div>

          <div className="brand-content">
            <div className="eyebrow">
              <span className="status-dot"></span>
              NOTIFICATION MANAGEMENT
            </div>

            <h1>
              Every message.
              <br />
              <span>Right on time.</span>
            </h1>

            <p>
              Manage all your customer notifications from one
              simple and powerful workspace.
            </p>

            <div className="brand-features">
              <div>✦ &nbsp; Multi-channel notifications</div>
              <div>✦ &nbsp; Smart event-based triggers</div>
              <div>✦ &nbsp; Centralized template management</div>
            </div>
          </div>

          <div className="brand-footer">
            © 2026 NotifyFlow. All rights reserved.
          </div>
        </section>

        <section className="login-form-panel">
          <div className="login-card">
            <div className="login-mobile-logo">
              <span className="brand-logo-icon">N</span>
              NotifyFlow
            </div>

            <div className="login-heading">
              <span className="section-kicker">ADMIN WORKSPACE</span>
              <h2>Welcome back</h2>
              <p>Enter your credentials to access your dashboard.</p>
            </div>

            <form onSubmit={handleLogin}>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />

              <div className="password-label">
                <label htmlFor="password">Password</label>
              </div>

              <div className="password-input">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button
                className="login-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in to dashboard"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="login-security">
              <span>♢</span>
              Secure admin access · Session protected
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
