import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";

export function HomePage() {
  const { user } = useAuth();

  return (
    <AppShell
      screenId="W-01 · LandingOverview"
      useCase="event catalog, logistical configurator & role workspaces"
    >
      <section className="card">
        <div className="workspace-header">
          <div>
            <h1 className="workspace-title" style={{ fontSize: 26 }}>
              EventPlan · Logistics & Service Configurator
            </h1>
            <p className="workspace-muted" style={{ marginTop: 8, maxWidth: 720 }}>
              Explore vetted event services, generate tailored recommendations from
              guest counts and constraints, compare budget tiers, and prepare a
              printable D-Day run-of-show.
            </p>
          </div>
          <div className="workspace-tabs">
            <Link className="btn btn-primary" to="/configurations">
              Configure an event
            </Link>
            <Link className="btn" to="/catalog">
              Browse catalog
            </Link>
          </div>
        </div>
      </section>

      <section className="grid-3">
        <div className="card">
          <h2 className="workspace-section-title" style={{ marginBottom: 8 }}>
            1. Catalog & Tiers
          </h2>
          <p className="workspace-muted">
            Filter approved venues, catering, and technical providers by city,
            capacity, outdoor suitability, and quality tier.
          </p>
          <Link className="btn btn-sm" to="/catalog">
            Open catalog
          </Link>
        </div>

        <div className="card">
          <h2 className="workspace-section-title" style={{ marginBottom: 8 }}>
            2. Custom Configurator
          </h2>
          <p className="workspace-muted">
            Generate recommendation reports comparing ESSENTIAL and COMFORT
            packages, then open the printable checklist.
          </p>
          <Link className="btn btn-sm" to="/configurations">
            Start configurator
          </Link>
        </div>

        <div className="card">
          <h2 className="workspace-section-title" style={{ marginBottom: 8 }}>
            3. Role Workspaces
          </h2>
          <p className="workspace-muted">
            {user?.role === "ADMIN"
              ? "Moderate pending listings and manage soft-deleted taxonomy."
              : user?.role === "PROVIDER"
                ? "Update your business profile, service pricing, and external links."
                : "Sign in as CLIENT, PROVIDER (phone required), or ADMIN."}
          </p>
          <Link
            className="btn btn-sm"
            to={
              user?.role === "ADMIN"
                ? "/admin"
                : user?.role === "PROVIDER"
                  ? "/provider/services"
                  : "/auth?mode=login"
            }
          >
            {user?.role === "ADMIN"
              ? "Admin console"
              : user?.role === "PROVIDER"
                ? "Provider workspace"
                : "Sign in"}
          </Link>
        </div>
      </section>

      <div className="notice-amber">
        Indicative pricing and automated logistical plans do not replace signed
        provider contracts or final on-site inspections (BR-04).
      </div>
    </AppShell>
  );
}