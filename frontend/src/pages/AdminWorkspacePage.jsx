import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { apiRequest, servicesApi } from "../services/api";

export function AdminWorkspacePage({ tab = "dashboard" }) {
  const { user } = useAuth();
  const [pendingServices, setPendingServices] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newTier, setNewTier] = useState({ name: "", rank_order: 1 });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const [pendingRes, allRes, catRes, tierRes] = await Promise.all([
        servicesApi.pending().catch(() => []),
        servicesApi.list().catch(() => []),
        apiRequest("/categories", { auth: false }).catch(() => []),
        apiRequest("/tiers", { auth: false }).catch(() => []),
      ]);

      setPendingServices(
        Array.isArray(pendingRes) ? pendingRes : pendingRes?.services || pendingRes?.data || []
      );
      setAllServices(
        Array.isArray(allRes) ? allRes : allRes?.services || allRes?.data || []
      );
      setCategories(
        Array.isArray(catRes) ? catRes : catRes?.categories || catRes?.data || []
      );
      setTiers(Array.isArray(tierRes) ? tierRes : tierRes?.tiers || tierRes?.data || []);
    } catch (err) {
      setError(err.message || "Unable to load admin workspace");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFeedback("");
    setError("");
  }, [tab]);

  useEffect(() => {
    if (user?.role === "ADMIN") loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleModerate = async (id, status) => {
    setFeedback("");
    setError("");
    if (status === "REJECTED" && !rejectionReason.trim()) {
      setError("Rejection reason is required when rejecting a listing.");
      return;
    }
    try {
      await servicesApi.moderate(
        id,
        status,
        status === "REJECTED" ? rejectionReason.trim() : undefined
      );
      setFeedback(`Service #${id} marked as ${status}.`);
      setRejectionReason("");
      await loadAdminData();
    } catch (err) {
      setError(err.message || "Moderation failed");
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setFeedback("");
    setError("");
    try {
      await apiRequest("/categories", {
        method: "POST",
        body: { name: newCategoryName.trim() },
      });
      setNewCategoryName("");
      setFeedback("Category created.");
      await loadAdminData();
    } catch (err) {
      setError(err.message || "Unable to create category");
    }
  };

  const handleCreateTier = async (e) => {
    e.preventDefault();
    if (!newTier.name.trim()) return;
    setFeedback("");
    setError("");
    try {
      await apiRequest("/tiers", {
        method: "POST",
        body: {
          name: newTier.name.trim().toUpperCase(),
          rank_order: Number(newTier.rank_order) || 1,
        },
      });
      setNewTier({ name: "", rank_order: 1 });
      setFeedback("Quality tier created.");
      await loadAdminData();
    } catch (err) {
      setError(err.message || "Unable to create tier");
    }
  };

  const handleSoftDelete = async (endpoint, id) => {
    setFeedback("");
    setError("");
    try {
      await apiRequest(`${endpoint}/${id}`, {
        method: "PATCH",
        body: { is_active: false },
      });
      setFeedback(`Item #${id} deactivated (soft delete, BR-05).`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || "Soft delete failed");
    }
  };

  if (!user || user.role !== "ADMIN") {
    return (
      <AppShell screenId="W-13" useCase="Admin-only guard (FR-02)">
        <div className="card workspace-guard">
          <h1 className="workspace-title">Administrator access required</h1>
          <p className="workspace-muted">
            Sign in with an <strong>ADMIN</strong> account to moderate listings and manage taxonomy.
          </p>
          <Link className="btn btn-primary" to="/auth?mode=login">
            Sign in
          </Link>
        </div>
      </AppShell>
    );
  }

  const activeCount = allServices.filter((s) => s.is_active !== false).length;

  return (
    <AppShell
      screenId={
        tab === "moderation"
          ? "W-14 · ModerationQueueView"
          : tab === "taxonomy"
            ? "W-15 · TaxonomyAdminView"
            : "W-13 · AdminDashboard"
      }
      useCase="administrative console (FR-02 / FR-03 / FR-06)"
    >
      <div className="card workspace-header">
        <div>
          <strong className="workspace-brand">EventPlan · Admin</strong>
          <div className="workspace-muted">
            {tab === "moderation"
              ? "Review pending provider submissions before catalog publication."
              : tab === "taxonomy"
                ? "Maintain categories and quality tiers using soft deletion."
                : "Operational overview of catalog volume and pending reviews."}
          </div>
        </div>
        <div className="workspace-tabs">
          <Link
            className={`btn btn-sm ${tab === "dashboard" ? "btn-primary" : ""}`}
            to="/admin"
          >
            Dashboard
          </Link>
          <Link
            className={`btn btn-sm ${tab === "moderation" ? "btn-primary" : ""}`}
            to="/admin/moderation"
          >
            Moderation
          </Link>
          <Link
            className={`btn btn-sm ${tab === "taxonomy" ? "btn-primary" : ""}`}
            to="/admin/taxonomy"
          >
            Taxonomy
          </Link>
          <button type="button" className="btn btn-sm" onClick={loadAdminData} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="notice-amber notice-ok workspace-banner" role="status">
          {feedback}
        </div>
      )}
      {error && (
        <div className="notice-amber notice-err workspace-banner" role="alert">
          {error}
        </div>
      )}

      {tab === "dashboard" && (
        <section className="grid-4">
          <div className="card kpi-card">
            <div className="kpi-label">Services</div>
            <div className="kpi-value">{allServices.length}</div>
          </div>
          <div className="card kpi-card">
            <div className="kpi-label">Active</div>
            <div className="kpi-value">{activeCount}</div>
          </div>
          <div className="card kpi-card">
            <div className="kpi-label">Pending review</div>
            <div className="kpi-value">{pendingServices.length}</div>
          </div>
          <div className="card kpi-card">
            <div className="kpi-label">Categories</div>
            <div className="kpi-value">{categories.length}</div>
          </div>
        </section>
      )}

      {tab === "moderation" && (
        <section className="card">
          <div className="workspace-section-header">
            <h2 className="workspace-section-title">Pending services</h2>
            <span className="badge badge-pending">{pendingServices.length} in queue</span>
          </div>

          <div className="table-wrap workspace-banner">
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Provider</th>
                  <th>Category</th>
                  <th>Tier</th>
                  <th>Ref. price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingServices.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="workspace-muted">
                      {loading ? "Loading queue..." : "No pending services in queue."}
                    </td>
                  </tr>
                ) : (
                  pendingServices.map((srv) => (
                    <tr key={srv.id}>
                      <td className="cell-strong">{srv.name}</td>
                      <td>{srv.provider_name || srv.business_name || "—"}</td>
                      <td>{srv.category_name || srv.category_id || "—"}</td>
                      <td>{srv.tier_name || srv.tier_id || "—"}</td>
                      <td className="cell-mono">
                        ${Number(srv.reference_price || 0).toFixed(2)}
                      </td>
                      <td className="cell-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleModerate(srv.id, "APPROVED")}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleModerate(srv.id, "REJECTED")}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <label className="field">
            <span>Rejection reason (required when rejecting)</span>
            <input
              className="control"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain missing logistical metadata or non-compliance..."
            />
          </label>

          <div className="notice-amber workspace-footer-note">
            Only APPROVED and active services appear in public search and recommendations (BR-01, US-07).
          </div>
        </section>
      )}

      {tab === "taxonomy" && (
        <>
          <section className="grid-2">
            <div className="card">
              <h2 className="workspace-section-title workspace-section-header">Categories</h2>
              <form className="inline-form" onSubmit={handleCreateCategory}>
                <input
                  className="control"
                  placeholder="New category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <button className="btn btn-primary btn-sm" type="submit">
                  + New
                </button>
              </form>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.id}>
                        <td className="cell-strong">{c.name}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => handleSoftDelete("/categories", c.id)}
                          >
                            Deactivate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h2 className="workspace-section-title workspace-section-header">Quality tiers</h2>
              <form className="inline-form" onSubmit={handleCreateTier}>
                <input
                  className="control"
                  placeholder="BUDGET / STANDARD / PREMIUM"
                  value={newTier.name}
                  onChange={(e) => setNewTier((t) => ({ ...t, name: e.target.value }))}
                />
                <input
                  className="control rank-input"
                  type="number"
                  min="1"
                  value={newTier.rank_order}
                  onChange={(e) => setNewTier((t) => ({ ...t, rank_order: e.target.value }))}
                />
                <button className="btn btn-primary btn-sm" type="submit">
                  + New
                </button>
              </form>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Rank</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tiers.map((t) => (
                      <tr key={t.id}>
                        <td className="cell-strong">{t.name}</td>
                        <td className="cell-mono">{t.rank_order}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => handleSoftDelete("/tiers", t.id)}
                          >
                            Deactivate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <div className="notice-amber">
            Deactivating a category or tier is a soft delete: past reports remain intact (BR-05).
          </div>
        </>
      )}
    </AppShell>
  );
}