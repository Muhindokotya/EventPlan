import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AppShell({ screenId = "W-00", useCase = "", children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth?mode=login");
  };

  return (
    <>
      <div className="topbar-meta">
        <span>{screenId}</span>
        <span>{useCase}</span>
      </div>

      <header className="nav">
        <Link className="brand" to="/">
          EventPlan
        </Link>

        <nav className="nav-actions" aria-label="Primary navigation">
          <Link className="btn btn-sm" to="/catalog">
            Catalog
          </Link>
          <Link className="btn btn-sm" to="/configurations">
            Configurator
          </Link>

          {(user?.role === "PROVIDER" || user?.role === "ADMIN") && (
            <Link className="btn btn-sm" to="/provider/services">
              Provider
            </Link>
          )}

          {user?.role === "ADMIN" && (
            <Link className="btn btn-sm" to="/admin">
              Admin
            </Link>
          )}

          {user ? (
            <>
              <span className="badge">
                {user.email || user.name || "User"} · {user.role}
              </span>
              <button type="button" className="btn btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <Link className="btn btn-primary btn-sm" to="/auth?mode=login">
              Sign in
            </Link>
          )}
        </nav>
      </header>

      <main className="container">{children}</main>
    </>
  );
}