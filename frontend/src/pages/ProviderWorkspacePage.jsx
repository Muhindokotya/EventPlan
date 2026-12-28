import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { apiRequest, servicesApi } from "../services/api";

const EMPTY_LINK = { label: "Website", url: "" };

function createEmptyServiceForm(categories = [], tiers = []) {
  return {
    name: "",
    category_id: categories[0]?.id ? String(categories[0].id) : "",
    tier_id: tiers[0]?.id ? String(tiers[0].id) : "",
    pricing_model: "FLAT_FEE",
    reference_price: "",
    min_capacity: "1",
    max_capacity: "100",
    is_outdoor_suitable: false,
    is_indoor_suitable: true,
    allows_external_catering: false,
    description: "",
    external_links: [{ ...EMPTY_LINK }],
  };
}

export function ProviderWorkspacePage({ mode = "services" }) {
  const { user } = useAuth();
  const isProfileTab = mode === "profile";

  const [profile, setProfile] = useState({
    business_name: "",
    city: "",
    phone: "",
    logo_url: "",
    description: "",
    is_verified: false,
  });
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tiers, setTiers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(!isProfileTab);
  const [editingId, setEditingId] = useState(null);
  const [serviceForm, setServiceForm] = useState(() => createEmptyServiceForm());

  const [urlError, setUrlError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [meRes, svcRes] = await Promise.all([
        apiRequest("/auth/me"),
        servicesApi.mine(),
      ]);

      const me = meRes?.data?.user || meRes?.user || meRes || {};
      if (me.provider_profile || me.business_name) {
        const p = me.provider_profile || me;
        setProfile({
          business_name: p.business_name || "",
          city: p.city || "",
          phone: p.phone || "",
          logo_url: p.logo_url || "",
          description: p.description || "",
          is_verified: Boolean(p.is_verified),
        });
      }

      const list = Array.isArray(svcRes)
        ? svcRes
        : svcRes?.services || svcRes?.data || [];
      setServices(list);

      const [catRes, tierRes] = await Promise.all([
        apiRequest("/categories", { auth: false }).catch(() => null),
        apiRequest("/tiers", { auth: false }).catch(() => null),
      ]);

      const nextCats = Array.isArray(catRes)
        ? catRes
        : catRes?.categories || catRes?.data || [];
      const nextTiers = Array.isArray(tierRes)
        ? tierRes
        : tierRes?.tiers || tierRes?.data || [];

      setCategories(nextCats);
      setTiers(nextTiers);

      if (!editingId) {
        setServiceForm((prev) => ({
          ...prev,
          category_id: prev.category_id || (nextCats[0]?.id ? String(nextCats[0].id) : ""),
          tier_id: prev.tier_id || (nextTiers[0]?.id ? String(nextTiers[0].id) : ""),
        }));
      }
    } catch (err) {
      setError(err.message || "Unable to load provider workspace");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFormOpen(!isProfileTab);
    setEditingId(null);
    setFeedback("");
    setError("");
  }, [isProfileTab]);

  useEffect(() => {
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFeedback("");
    setError("");

    if (!profile.phone.trim()) {
      setError("Phone is required for provider profiles.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/providers/profile", {
        method: "PUT",
        body: {
          business_name: profile.business_name.trim(),
          city: profile.city.trim(),
          phone: profile.phone.trim(),
          logo_url: profile.logo_url.trim() || null,
          description: profile.description.trim() || null,
        },
      });
      setFeedback("Business profile saved.");
      await loadData();
    } catch (err) {
      setError(err.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  const validateLinks = (links) => {
    const valid = links.filter((l) => l.url && l.url.trim() !== "");
    for (const l of valid) {
      if (!/^https?:\/\/.+/i.test(l.url.trim())) {
        return "Invalid URL format (must match https?://...)";
      }
    }
    return "";
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setFeedback("");
    setError("");

    const linkErr = validateLinks(serviceForm.external_links);
    setUrlError(linkErr);
    if (linkErr) return;

    const payload = {
      name: serviceForm.name.trim(),
      category_id: Number(serviceForm.category_id) || undefined,
      tier_id: Number(serviceForm.tier_id) || undefined,
      pricing_model: serviceForm.pricing_model,
      reference_price: Number(serviceForm.reference_price),
      min_capacity: Number(serviceForm.min_capacity),
      max_capacity: Number(serviceForm.max_capacity),
      is_outdoor_suitable: Boolean(serviceForm.is_outdoor_suitable),
      is_indoor_suitable: Boolean(serviceForm.is_indoor_suitable),
      allows_external_catering: Boolean(serviceForm.allows_external_catering),
      description: serviceForm.description.trim(),
      external_links: serviceForm.external_links
        .filter((l) => l.url && l.url.trim() !== "")
        .map((l) => ({ label: l.label, url: l.url.trim() })),
    };

    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/services/${editingId}`, { method: "PUT", body: payload });
        setFeedback(`Service #${editingId} updated.`);
      } else {
        await servicesApi.create(payload);
        setFeedback("Service submitted for approval (PENDING).");
      }
      setEditingId(null);
      setServiceForm(createEmptyServiceForm(categories, tiers));
      await loadData();
    } catch (err) {
      setError(err.message || "Service submission failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (srv) => {
    setEditingId(srv.id);
    setFormOpen(true);
    setUrlError("");
    setServiceForm({
      name: srv.name || "",
      category_id: srv.category_id ? String(srv.category_id) : "",
      tier_id: srv.tier_id ? String(srv.tier_id) : "",
      pricing_model: srv.pricing_model || "FLAT_FEE",
      reference_price: srv.reference_price ?? "",
      min_capacity: srv.min_capacity ?? 1,
      max_capacity: srv.max_capacity ?? 100,
      is_outdoor_suitable: Boolean(srv.is_outdoor_suitable),
      is_indoor_suitable: srv.is_indoor_suitable !== false,
      allows_external_catering: Boolean(srv.allows_external_catering),
      description: srv.description || "",
      external_links:
        Array.isArray(srv.external_links) && srv.external_links.length
          ? srv.external_links.map((l) => ({ label: l.label || "Website", url: l.url || "" }))
          : [{ ...EMPTY_LINK }],
    });
  };

  const handleDeactivate = async (id) => {
    setError("");
    setFeedback("");
    try {
      await servicesApi.setStatus(id, false);
      setFeedback(`Service #${id} deactivated (soft delete, BR-05).`);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to deactivate service");
    }
  };

  if (!user || (user.role !== "PROVIDER" && user.role !== "ADMIN")) {
    return (
      <AppShell screenId={isProfileTab ? "W-11" : "W-12"} useCase="provider guard (HTTP 403)">
        <div className="card workspace-guard">
          <h1 className="workspace-title">Provider access required</h1>
          <p className="workspace-muted">
            Sign in with a <strong>PROVIDER</strong> account to manage your business profile and listings.
          </p>
          <Link className="btn btn-primary" to="/auth?mode=login">
            Sign in
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      screenId={isProfileTab ? "W-11 · ProviderProfileForm" : "W-12 · ProviderServicesView"}
      useCase={
        isProfileTab
          ? "business profile (US-03 / FR-04)"
          : "manage services + external links (US-05, US-06)"
      }
    >
      <div className="card workspace-header">
        <div>
          <strong className="workspace-brand">EventPlan · Provider</strong>
          <div className="workspace-muted">
            {isProfileTab
              ? "Maintain verified contact metadata and business identity."
              : "Publish listings and external channels for moderation."}
          </div>
        </div>
        <div className="workspace-tabs">
          <Link
            className={`btn btn-sm ${!isProfileTab ? "btn-primary" : ""}`}
            to="/provider/services"
          >
            My services
          </Link>
          <Link
            className={`btn btn-sm ${isProfileTab ? "btn-primary" : ""}`}
            to="/provider/profile"
          >
            Profile
          </Link>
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

      {isProfileTab ? (
        <form className="card workspace-form-card" onSubmit={handleSaveProfile}>
          <h2 className="workspace-section-title">Business profile</h2>

          <label className="field">
            <span>Business name *</span>
            <input
              className="control"
              required
              value={profile.business_name}
              onChange={(e) => setProfile((p) => ({ ...p, business_name: e.target.value }))}
            />
          </label>

          <div className="grid-2">
            <label className="field">
              <span>City *</span>
              <input
                className="control"
                required
                value={profile.city}
                onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
              />
            </label>

            <label className="field">
              <span>Phone *</span>
              <input
                className="control"
                required
                placeholder="+243 000 000 000"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              />
            </label>
          </div>

          <label className="field">
            <span>Logo (URL)</span>
            <input
              className="control"
              placeholder="https://..."
              value={profile.logo_url}
              onChange={(e) => setProfile((p) => ({ ...p, logo_url: e.target.value }))}
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              className="control"
              rows={4}
              value={profile.description}
              onChange={(e) => setProfile((p) => ({ ...p, description: e.target.value }))}
            />
          </label>

          <div className="workspace-meta-row">
            <span>Verification status:</span>
            <span className={`badge ${profile.is_verified ? "badge-approved" : "badge-pending"}`}>
              {profile.is_verified ? "Verified" : "Pending verification"}
            </span>
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save profile"}
          </button>
        </form>
      ) : (
        <>
          <section className="card">
            <div className="workspace-section-header">
              <h2 className="workspace-section-title">My services</h2>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingId(null);
                  setUrlError("");
                  setServiceForm(createEmptyServiceForm(categories, tiers));
                  setFormOpen(true);
                }}
              >
                + New service
              </button>
            </div>

            {loading ? (
              <p className="workspace-muted">Loading provider services...</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Tier</th>
                      <th>Ref. price</th>
                      <th>Moderation</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="workspace-muted">
                          No services listed yet.
                        </td>
                      </tr>
                    ) : (
                      services.map((srv) => {
                        const status = String(srv.approval_status || "PENDING").toUpperCase();
                        const badgeClass =
                          status === "APPROVED"
                            ? "badge-approved"
                            : status === "REJECTED"
                              ? "badge-rejected"
                              : "badge-pending";
                        return (
                          <tr key={srv.id}>
                            <td className="cell-strong">{srv.name}</td>
                            <td>{srv.category_name || srv.category_id || "—"}</td>
                            <td>{srv.tier_name || srv.tier_id || "—"}</td>
                            <td className="cell-mono">
                              {Number(srv.reference_price || 0) > 0 ? `${Number(srv.reference_price).toFixed(2)}` : "Quote required"}
                            </td>
                            <td>
                              <span className={`badge ${badgeClass}`}>{status}</span>
                            </td>
                            <td className="cell-actions">
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => startEdit(srv)}
                              >
                                Edit
                              </button>
                              {srv.is_active !== false && (
                                <button
                                  type="button"
                                  className="btn btn-sm"
                                  onClick={() => handleDeactivate(srv.id)}
                                >
                                  Deactivate
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {formOpen && (
            <form className="card workspace-form" onSubmit={handleServiceSubmit}>
              <h2 className="workspace-section-title">
                Service form ({editingId ? `Edit #${editingId}` : "Create"})
              </h2>

              <div className="grid-2">
                <label className="field">
                  <span>Name *</span>
                  <input
                    className="control"
                    required
                    value={serviceForm.name}
                    onChange={(e) => setServiceForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </label>

                <label className="field">
                  <span>Category *</span>
                  <select
                    className="control"
                    required
                    value={serviceForm.category_id}
                    onChange={(e) =>
                      setServiceForm((f) => ({ ...f, category_id: e.target.value }))
                    }
                  >
                    <option value="">Select</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Quality tier *</span>
                  <select
                    className="control"
                    required
                    value={serviceForm.tier_id}
                    onChange={(e) => setServiceForm((f) => ({ ...f, tier_id: e.target.value }))}
                  >
                    <option value="">Select</option>
                    {tiers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Pricing model *</span>
                  <select
                    className="control"
                    value={serviceForm.pricing_model}
                    onChange={(e) =>
                      setServiceForm((f) => ({ ...f, pricing_model: e.target.value }))
                    }
                  >
                    <option value="FLAT_FEE">FLAT_FEE</option>
                    <option value="PER_GUEST">PER_GUEST</option>
                  </select>
                </label>

                <label className="field">
                  <span>Min capacity (guests) *</span>
                  <input
                    className="control"
                    type="number"
                    min="1"
                    required
                    value={serviceForm.min_capacity}
                    onChange={(e) =>
                      setServiceForm((f) => ({ ...f, min_capacity: e.target.value }))
                    }
                  />
                </label>

                <label className="field">
                  <span>Max capacity (guests) *</span>
                  <input
                    className="control"
                    type="number"
                    min="1"
                    required
                    value={serviceForm.max_capacity}
                    onChange={(e) =>
                      setServiceForm((f) => ({ ...f, max_capacity: e.target.value }))
                    }
                  />
                </label>

                <label className="field">
                  <span>Reference price (USD) *</span>
                  <input
                    className="control"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={serviceForm.reference_price}
                    onChange={(e) =>
                      setServiceForm((f) => ({ ...f, reference_price: e.target.value }))
                    }
                  />
                </label>

                <div className="workspace-checks">
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={serviceForm.is_outdoor_suitable}
                      onChange={(e) =>
                        setServiceForm((f) => ({ ...f, is_outdoor_suitable: e.target.checked }))
                      }
                    />
                    <span>Suitable for outdoor events</span>
                  </label>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={serviceForm.is_indoor_suitable}
                      onChange={(e) =>
                        setServiceForm((f) => ({ ...f, is_indoor_suitable: e.target.checked }))
                      }
                    />
                    <span>Suitable for indoor events</span>
                  </label>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={serviceForm.allows_external_catering}
                      onChange={(e) =>
                        setServiceForm((f) => ({
                          ...f,
                          allows_external_catering: e.target.checked,
                        }))
                      }
                    />
                    <span>Allows external catering</span>
                  </label>
                </div>
              </div>

              <label className="field">
                <span>Description *</span>
                <textarea
                  className="control"
                  required
                  rows={3}
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm((f) => ({ ...f, description: e.target.value }))
                  }
                />
              </label>

              <div className="workspace-links">
                <div className="workspace-section-header">
                  <strong>External links</strong>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setServiceForm((f) => ({
                        ...f,
                        external_links: [...f.external_links, { ...EMPTY_LINK }],
                      }))
                    }
                  >
                    + Add link
                  </button>
                </div>

                {serviceForm.external_links.map((lnk, idx) => (
                  <div className="link-row" key={idx}>
                    <select
                      className="control"
                      value={lnk.label}
                      onChange={(e) => {
                        const next = [...serviceForm.external_links];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setServiceForm((f) => ({ ...f, external_links: next }));
                      }}
                    >
                      <option value="Website">Website</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Catalog PDF">Catalog PDF</option>
                    </select>
                    <input
                      className="control"
                      placeholder="https://..."
                      value={lnk.url}
                      onChange={(e) => {
                        const next = [...serviceForm.external_links];
                        next[idx] = { ...next[idx], url: e.target.value };
                        setServiceForm((f) => ({ ...f, external_links: next }));
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        setServiceForm((f) => ({
                          ...f,
                          external_links: f.external_links.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Delete
                    </button>
                  </div>
                ))}

                {urlError && (
                  <div className="notice-amber notice-err" role="alert">
                    {urlError}
                  </div>
                )}
              </div>

              <div className="workspace-footer-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditingId(null);
                    setFormOpen(false);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Submitting..." : "Submit for approval"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </AppShell>
  );
}