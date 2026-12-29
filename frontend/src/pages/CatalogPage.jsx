import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { servicesApi } from "../services/api";

const SERVICE_IMAGES = [
  {
    keywords: ["venue", "hall", "reception", "location", "hotel", "garden", "salle"],
    url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["cater", "food", "restaurant", "meal", "buffet", "cuisine", "traiteur"],
    url: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["photo", "video", "camera", "photograph", "film"],
    url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["sound", "audio", "sono", "music", "dj", "stage", "light", "lighting", "speaker"],
    url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["decor", "flower", "decoration", "floral", "design", "ornament"],
    url: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["cake", "dessert", "birthday", "patisserie", "bakery"],
    url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["entertainment", "animation", "live band", "band", "orchestre", "musician", "musique"],
    url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["beauty", "styling", "makeup", "maquillage", "coiffure", "hair", "salon"],
    url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["event management", "coordination", "planner", "planning", "organisateur", "organisation", "accueil", "cleaning", "nettoyage", "ceremony", "ceremonie"],
    url: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["gift", "souvenir", "souvenirs", "stationery", "invitation", "print"],
    url: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["transport", "car", "vehicle", "bus", "shuttle"],
    url: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["security", "guard", "safety"],
    url: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85",
  },
  {
    keywords: ["tent", "equipment", "furniture", "chair", "table", "rental", "location"],
    url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
  },
];

const DEFAULT_SERVICE_IMAGE =
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85";

const SERVICE_FALLBACK_IMAGES = [
  DEFAULT_SERVICE_IMAGE,
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
];

function getServiceImage(service) {
  const searchableText = [
    service?.category_name,
    service?.name,
    service?.description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const categoryImage = SERVICE_IMAGES.find(({ keywords }) =>
    keywords.some((keyword) => searchableText.includes(keyword))
  )?.url;

  if (categoryImage) return categoryImage;

  // Stable fallback: even an unknown/new service always receives a photo.
  const identity = String(service?.id ?? service?.name ?? "event-service");
  const hash = [...identity].reduce(
    (total, character) => (total * 31 + character.charCodeAt(0)) >>> 0,
    0
  );

  return SERVICE_FALLBACK_IMAGES[hash % SERVICE_FALLBACK_IMAGES.length];
}

export function CatalogPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    q: "",
    min_capacity: "",
    max_price: "",
    outdoor_only: false,
    external_catering: false,
  });

  const loadServices = async (currentFilters = filters) => {
    setLoading(true);
    setError("");
    try {
      const data = await servicesApi.list(currentFilters);
      const list = Array.isArray(data) ? data : data?.services || data?.data || [];
      setServices(list);
    } catch (err) {
      setError(err.message || "Unable to load catalog");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadServices(filters);
  };

  return (
    <AppShell screenId="W-04 · CatalogView" useCase="browse approved catalog (US-08 / US-09)">
      <section className="card">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>Event Services Catalog</h1>
            <p style={{ margin: "4px 0 0", color: "var(--text-muted)", fontSize: 14 }}>
              Only approved and active services appear in public search and recommendations.
            </p>
          </div>
          <Link className="btn btn-primary" to="/configurations">
            Generate configuration
          </Link>
        </div>

        <form
          onSubmit={handleFilterSubmit}
          className="grid-4"
          style={{ marginTop: 16, alignItems: "end" }}
        >
          <label>
            Keyword
            <input
              placeholder="Venue, catering, audio..."
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <label>
            Min capacity (guests)
            <input
              type="number"
              min="0"
              value={filters.min_capacity}
              onChange={(e) => setFilters((f) => ({ ...f, min_capacity: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <label>
            Max reference price
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.max_price}
              onChange={(e) => setFilters((f) => ({ ...f, max_price: e.target.value }))}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 13 }}>
              <input
                type="checkbox"
                checked={filters.outdoor_only}
                onChange={(e) => setFilters((f) => ({ ...f, outdoor_only: e.target.checked }))}
              />{" "}
              Outdoor suitable
            </label>
            <label style={{ fontSize: 13 }}>
              <input
                type="checkbox"
                checked={filters.external_catering}
                onChange={(e) => setFilters((f) => ({ ...f, external_catering: e.target.checked }))}
              />{" "}
              External catering allowed
            </label>
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8 }}>
            <button className="btn btn-primary btn-sm" type="submit">
              Apply filters
            </button>
            <button
              className="btn btn-sm"
              type="button"
              onClick={() => {
                const reset = {
                  q: "",
                  min_capacity: "",
                  max_price: "",
                  outdoor_only: false,
                  external_catering: false,
                };
                setFilters(reset);
                loadServices(reset);
              }}
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="notice-amber" style={{ marginBottom: 16, borderLeftColor: "#9f1d1d" }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card">Loading catalog...</div>
      ) : services.length === 0 ? (
        <div className="card">No approved services match the current filters.</div>
      ) : (
        <section className="grid-3">
          {services.map((srv) => {
            const links = Array.isArray(srv.external_links) ? srv.external_links : [];
            return (
              <article className="card" key={srv.id} style={{ overflow: "hidden", padding: 0 }}>
                <div
                  style={{
                    height: 172,
                    position: "relative",
                    overflow: "hidden",
                    background: "linear-gradient(135deg, #34445c, #172235)",
                  }}
                >
                  <img
                    src={getServiceImage(srv)}
                    alt={`Photo illustrative : ${srv.name}`}
                    loading="lazy"
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (image.dataset.fallbackApplied === "true") {
                        image.style.display = "none";
                        return;
                      }
                      image.dataset.fallbackApplied = "true";
                      image.src = DEFAULT_SERVICE_IMAGE;
                    }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "flex-end",
                      padding: 14,
                      background: "linear-gradient(180deg, rgba(12, 18, 30, 0.04) 15%, rgba(12, 18, 30, 0.72) 100%)",
                      pointerEvents: "none",
                    }}
                  >
                    <span style={{
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      textShadow: "0 1px 3px rgba(0,0,0,.55)",
                    }}>
                      {srv.category_name || "Event service"}
                    </span>
                  </div>
                </div>
                <div style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span className="badge badge-approved">
                    {srv.approval_status || "APPROVED"}
                  </span>
                  <span className="badge">{srv.pricing_model || "FLAT_FEE"}</span>
                </div>

                <h2 style={{ margin: "10px 0 4px", fontSize: 18 }}>{srv.name}</h2>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 10 }}>
                  {srv.provider_name || srv.business_name || "Provider"} ·{" "}
                  {srv.provider_city || srv.city || "—"} · {srv.category_name || "Category"}
                </div>

                <p style={{ fontSize: 14, margin: "0 0 12px" }}>{srv.description || "—"}</p>

                <div style={{ fontSize: 13, fontFamily: "var(--font-mono)", marginBottom: 12 }}>
                  Ref. price: <strong>{Number(srv.reference_price || 0) > 0 ? `${Number(srv.reference_price).toFixed(2)}` : "Price to be confirmed"}</strong>
                  <br />
                  Capacity: {srv.min_capacity ?? "—"}–{srv.max_capacity ?? "—"} guests
                </div>

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {links.map((lnk, idx) => (
                    <a
                      key={lnk.id || idx}
                      className="btn btn-sm"
                      href={lnk.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {lnk.label || "Link"}
                    </a>
                  ))}
                </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <div className="notice-amber">
        Prices are internal reference values, not live quotes. Date availability and final price must be verified
        directly with the provider.
      </div>
    </AppShell>
  );
}