
import { NavLink, useNavigate } from "react-router-dom";
import api, { getCSRFToken } from "../services/api";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
        // First logout from OneSignal.
        await new Promise((resolve) => {
        window.OneSignalDeferred = window.OneSignalDeferred || [];

        window.OneSignalDeferred.push(async function (OneSignal) {
            try {
            await OneSignal.logout();
            } catch (error) {
            console.error("OneSignal logout failed:", error);
            } finally {
            resolve();
            }
        });
        });

        // Then logout from Django session.
        const csrfToken = await getCSRFToken();

        await api.post(
        "/auth/logout/",
        {},
        {
            headers: {
            "X-CSRFToken": csrfToken,
            },
        }
        );

        navigate("/login");

    } catch (error) {
        console.error("Logout failed:", error);
        alert("Unable to logout. Please try again.");
    }
    };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-logo-icon">N</span>
        <div>
          <strong>NotifyFlow</strong>
          <small>ADMIN CONSOLE</small>
        </div>
      </div>

      <div className="sidebar-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-link">
          <span className="nav-icon">▦</span>
          Dashboard
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon">?</div>
          <div>
            <strong>Need help?</strong>
            <small>Manage your notifications</small>
          </div>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          <span>↪</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}
