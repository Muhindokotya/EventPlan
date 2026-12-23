import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";

export function AuthPage() {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "register" ? "register" : "login";
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "CLIENT",
    business_name: "",
    city: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        const me = await login({ email: form.email, password: form.password });
        if (me?.role === "ADMIN") navigate("/admin");
        else if (me?.role === "PROVIDER") navigate("/provider/services");
        else navigate("/configurations");
      } else {
        const payload = {
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        };
        if (form.role === "PROVIDER") {
          payload.business_name = form.business_name.trim();
          payload.city = form.city.trim();
          payload.phone = form.phone.trim();
        }
        const me = await register(payload);
        if (me?.role === "PROVIDER") navigate("/provider/profile");
        else navigate("/configurations");
      }
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      screenId="Auth"
      useCase={mode === "register" ? "register account (US-01)" : "sign in (US-02)"}
    >
      <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === "login" ? "btn-primary" : ""}`}
            onClick={() => setParams({ mode: "login" })}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === "register" ? "btn-primary" : ""}`}
            onClick={() => setParams({ mode: "register" })}
          >
            Sign up
          </button>
        </div>

        <h1 style={{ marginTop: 0, fontSize: 22 }}>
          {mode === "login" ? "Sign in to EventPlan" : "Create an account"}
        </h1>

        {error && (
          <div className="notice-amber" style={{ marginBottom: 14, borderLeftColor: "#9f1d1d" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          {mode === "register" && (
            <>
              <label>
                Full name *
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => updateField("full_name", e.target.value)}
                  style={{ width: "100%", padding: 8, marginTop: 4 }}
                />
              </label>

              <label>
                Role *
                <select
                  value={form.role}
                  onChange={(e) => updateField("role", e.target.value)}
                  style={{ width: "100%", padding: 8, marginTop: 4 }}
                >
                  <option value="CLIENT">CLIENT</option>
                  <option value="PROVIDER">PROVIDER</option>
                </select>
              </label>
            </>
          )}

          <label>
            Email *
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <label>
            Password *
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          {mode === "register" && form.role === "PROVIDER" && (
            <>
              <label>
                Business name *
                <input
                  required
                  value={form.business_name}
                  onChange={(e) => updateField("business_name", e.target.value)}
                  style={{ width: "100%", padding: 8, marginTop: 4 }}
                />
              </label>
              <label>
                City *
                <input
                  required
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  style={{ width: "100%", padding: 8, marginTop: 4 }}
                />
              </label>
              <label>
                Phone *
                <input
                  required
                  placeholder="+243 ..."
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  style={{ width: "100%", padding: 8, marginTop: 4 }}
                />
              </label>
            </>
          )}

          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}