import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { configurationsApi } from "../services/api";

export function ConfigurationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [limitation, setLimitation] = useState(null);

  const [form, setForm] = useState({
    event_type: "Wedding",
    budget_max: 5000,
    guest_count: 120,
    environment: "OUTDOOR",
  });

  const loadHistory = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await configurationsApi.list();
      const list = Array.isArray(data) ? data : data?.configurations || data?.data || [];
      setHistory(list);
    } catch (err) {
      setError(err.message || "Unable to load saved configurations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");
    setLimitation(null);

    if (!user) {
      navigate("/auth?mode=login");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        event_type: form.event_type,
        budget_max: Number(form.budget_max),
        guest_count: Number(form.guest_count),
        environment: form.environment,
      };
      const result = await configurationsApi.create(payload);
      const reports = Array.isArray(result?.reports) ? result.reports : [];
      const requestId = result?.request?.id || result?.configuration?.id || result?.id;

      if (reports.length < 2 && requestId) {
        setLimitation({
          requestId,
          reportsCount: reports.length,
          reasons: result?.warnings || result?.limitations || [
            "Fewer than 2 valid Essential/Comfort combinations matched budget, capacity, or environment rules.",
          ],
        });
        await loadHistory();
        return;
      }

      if (requestId) {
        navigate(`/configurations/${requestId}`, { state: { result } });
      } else {
        await loadHistory();
      }
    } catch (err) {
      setError(err.message || "Configuration generation failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell screenId="W-09 · SavedConfigurationsView" useCase="generate & consult requests (US-10 / US-15)">
      <section className="card">
        <h1 style={{ marginTop: 0, fontSize: 22 }}>Logistics Configurator</h1>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
          Generate rule-based Essential and Comfort package proposals with automated equipment quantities.
        </p>

        {!user && (
          <div className="notice-amber" style={{ marginBottom: 14 }}>
            Sign in as a <strong>CLIENT</strong> to generate and persist configuration reports.{" "}
            <Link to="/auth?mode=login">Sign in</Link>
          </div>
        )}

        {error && (
          <div className="notice-amber" style={{ marginBottom: 14, borderLeftColor: "#9f1d1d" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="grid-4" style={{ alignItems: "end" }}>
          <label>
            Event type *
            <select
              value={form.event_type}
              onChange={(e) => setForm((f) => ({ ...f, event_type: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            >
              <option value="Wedding">Wedding</option>
              <option value="Conference">Conference</option>
              <option value="Birthday">Birthday</option>
              <option value="Corporate Seminar">Corporate Seminar</option>
            </select>
          </label>

          <label>
            Budget max (USD) *
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={form.budget_max}
              onChange={(e) => setForm((f) => ({ ...f, budget_max: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <label>
            Guest count *
            <input
              type="number"
              min="1"
              required
              value={form.guest_count}
              onChange={(e) => setForm((f) => ({ ...f, guest_count: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <label>
            Environment *
            <select
              value={form.environment}
              onChange={(e) => setForm((f) => ({ ...f, environment: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            >
              <option value="INDOOR">INDOOR</option>
              <option value="OUTDOOR">OUTDOOR</option>
            </select>
          </label>

          <div style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Generating..." : "Generate configuration"}
            </button>
          </div>
        </form>
      </section>

      {limitation && (
        <section className="card" style={{ borderColor: "var(--amber-border)" }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>
            W-10 · WE COULD NOT GENERATE TWO VALID ALTERNATIVES
          </h2>
          <div className="notice-amber" style={{ marginBottom: 14 }}>
            <strong>Reasons detected by the engine:</strong>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
              {limitation.reasons.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link className="btn btn-sm" to="/catalog">Browse catalog</Link>
            {limitation.reportsCount > 0 && (
              <Link className="btn btn-primary btn-sm" to={`/configurations/${limitation.requestId}`}>
                View partial result ({limitation.reportsCount} alternative)
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: 18 }}>MY CONFIGURATIONS</h2>

        {!user ? (
          <p style={{ color: "var(--text-muted)" }}>Authenticate to view your saved requests.</p>
        ) : loading ? (
          <p>Loading configurations...</p>
        ) : history.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>
            You have not generated any configuration yet.
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Request</th>
                <th>Date</th>
                <th>Budget</th>
                <th>Event type</th>
                <th>Guests</th>
                <th>Env</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((cfg) => (
                <tr key={cfg.id}>
                  <td style={{ fontFamily: "var(--font-mono)" }}>#{cfg.id}</td>
                  <td>{cfg.created_at ? String(cfg.created_at).slice(0, 10) : "—"}</td>
                  <td>${Number(cfg.budget_max || 0).toLocaleString()}</td>
                  <td>{cfg.event_type}</td>
                  <td>{cfg.guest_count}</td>
                  <td>{cfg.environment}</td>
                  <td>
                    <Link className="btn btn-sm" to={`/configurations/${cfg.id}`}>
                      View report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </AppShell>
  );
}