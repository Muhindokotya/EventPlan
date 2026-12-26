
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { configurationsApi } from "../services/api";

function normalizeReportPayload(raw) {
  const container = raw?.data || raw || {};
  const request = container.request || container.configuration || container;

  const reports = Array.isArray(container.reports)
    ? container.reports
    : Array.isArray(request?.reports)
      ? request.reports
      : [];

  return { request, reports };
}

function getCategoryName(item) {
  return (
    item.category_name ||
    item.category?.name ||
    item.category ||
    "—"
  );
}

function getProviderName(item) {
  return (
    item.provider_name ||
    item.provider?.business_name ||
    item.provider?.name ||
    item.business_name ||
    "—"
  );
}

export function ReportPage() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePackage, setActivePackage] = useState("ESSENTIAL");

  useEffect(() => {
    let active = true;

    const fetchReport = async () => {
      setLoading(true);
      setError("");

      try {
        const raw = await configurationsApi.get(id);

        if (!active) return;

        const normalized = normalizeReportPayload(raw);
        setData(normalized);

        if (normalized.reports.length > 0) {
          const hasEssential = normalized.reports.some(
            (report) =>
              String(report.package_type).toUpperCase() === "ESSENTIAL"
          );

          setActivePackage(
            hasEssential
              ? "ESSENTIAL"
              : String(normalized.reports[0].package_type).toUpperCase()
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load report");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      active = false;
    };
  }, [id]);

  const { request, reports } = data || {
    request: null,
    reports: [],
  };

  const currentReport = useMemo(() => {
    if (!reports.length) return null;

    return (
      reports.find(
        (report) =>
          String(report.package_type).toUpperCase() === activePackage
      ) || reports[0]
    );
  }, [reports, activePackage]);

  const budgetMax = Number(request?.budget_max || 0);
  const totalCost = Number(currentReport?.total_estimated_cost || 0);
  const remainingBudget = budgetMax - totalCost;

  const items = Array.isArray(currentReport?.items)
    ? currentReport.items
    : Array.isArray(currentReport?.report_items)
      ? currentReport.report_items
      : [];

  const collectedLinks = useMemo(() => {
    const list = [];

    items.forEach((item) => {
      const links =
        item.external_links ||
        item.service?.external_links ||
        [];

      links.forEach((link, index) => {
        if (link?.url) {
          list.push({
            key: `${item.id || item.service_id || "item"}-${link.id || index}`,
            label: `${item.service_name || item.name || "Service"} — ${link.label || "Link"}`,
            url: link.url,
          });
        }
      });
    });

    return list;
  }, [items]);

  return (
    <AppShell
      screenId="W-07 · RecommendationReportView"
      useCase="generate + compare + save (US-11, US-12, US-15)"
    >
      <div
        className="card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <strong>Request #{request?.id || id}</strong>

          {request && (
            <span
              style={{
                color: "var(--text-muted)",
                marginLeft: 10,
              }}
            >
              Budget: ${budgetMax.toLocaleString()} ·
              {" "}Guests: {request.guest_count ?? "—"} ·
              {" "}{request.event_type || "—"} ·
              {" "}{request.environment || "—"}
            </span>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="badge badge-approved">
            Saved automatically
          </span>

          <Link className="btn btn-sm" to="/configurations">
            New request
          </Link>

          <Link className="btn btn-sm" to="/configurations">
            My configurations
          </Link>
        </div>
      </div>

      {error && (
        <div
          className="notice-amber"
          style={{
            marginBottom: 16,
            borderLeftColor: "#9f1d1d",
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="card">
          Loading recommendation report...
        </div>
      ) : !currentReport ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>
            No report available
          </h2>

          <Link
            className="btn btn-primary btn-sm"
            to="/configurations"
          >
            Back to configurator
          </Link>
        </div>
      ) : (
        <>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 16,
              flexWrap: "wrap",
            }}
          >
            {["ESSENTIAL", "COMFORT"].map((pkg) => {
              const exists = reports.some(
                (report) =>
                  String(report.package_type).toUpperCase() === pkg
              );

              if (!exists) return null;

              const isActive =
                String(currentReport.package_type).toUpperCase() === pkg;

              return (
                <button
                  key={pkg}
                  type="button"
                  className={`btn ${isActive ? "btn-primary" : ""}`}
                  onClick={() => setActivePackage(pkg)}
                >
                  {pkg === "ESSENTIAL"
                    ? "Essential Pack — core services, lower cost"
                    : "Comfort Pack — higher-tier services"}
                </button>
              );
            })}
          </div>

          <section
            className="grid-3"
            style={{ gridTemplateColumns: "2fr 1fr" }}
          >
            <div className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <h1 style={{ margin: 0, fontSize: 20 }}>
                  {String(currentReport.package_type).toUpperCase() === "COMFORT"
                    ? "Comfort Pack"
                    : "Essential Pack"}
                </h1>

                <span className="badge">
                  {currentReport.score != null
                    ? `Score ${currentReport.score} / 100`
                    : "Rule-based"}
                </span>
              </div>

              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Service</th>
                    <th>Provider</th>
                    <th>Pricing</th>
                    <th>Cost</th>
                  </tr>
                </thead>

                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        style={{ color: "var(--text-muted)" }}
                      >
                        No itemized services returned for this snapshot.
                      </td>
                    </tr>
                  ) : (
                    items.map((item, index) => (
                      <tr key={item.id || item.service_id || index}>
                        <td>{getCategoryName(item)}</td>

                        <td>
                          {item.service_name || item.name || "—"}
                        </td>

                        <td>{getProviderName(item)}</td>

                        <td
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 12,
                          }}
                        >
                          {item.pricing_model || "FLAT_FEE"}
                        </td>

                        <td
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          $
                          {Number(
                            item.snapshot_price ?? item.cost ?? 0
                          ).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}

                  <tr
                    style={{
                      background: "var(--bg-subtle)",
                      fontWeight: 700,
                    }}
                  >
                    <td colSpan="4">Estimated total</td>

                    <td style={{ fontFamily: "var(--font-mono)" }}>
                      ${totalCost.toFixed(2)}
                    </td>
                  </tr>

                  <tr style={{ background: "var(--bg-subtle)" }}>
                    <td colSpan="4">Remaining budget</td>

                    <td
                      style={{
                        fontFamily: "var(--font-mono)",
                        color:
                          remainingBudget < 0
                            ? "var(--err-text)"
                            : "var(--ok-text)",
                        fontWeight: 600,
                      }}
                    >
                      ${remainingBudget.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <aside
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div>
                <h2 style={{ margin: "0 0 8px", fontSize: 15 }}>
                  WHY THIS PROPOSAL
                </h2>

                <p
                  style={{
                    margin: 0,
                    fontSize: 14,
                    color: "var(--text-muted)",
                  }}
                >
                  {currentReport.explanation ||
                    "Generated from approved services matching capacity, environment, and budget rules."}
                </p>
              </div>

              <Link
                className="btn btn-primary"
                to={`/configurations/${id}/plan`}
              >
                View logistical plan
              </Link>

              <div>
                <h3 style={{ margin: "0 0 6px", fontSize: 14 }}>
                  Provider external links
                </h3>

                {collectedLinks.length === 0 ? (
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: "var(--text-muted)",
                    }}
                  >
                    Inspect the catalog to open provider contact channels.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    {collectedLinks.map((link) => (
                      <a
                        key={link.key}
                        className="btn btn-sm"
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </section>

          <div className="notice-amber">
            Prices are internal reference values, not live quotes. Date
            availability and final price must be verified directly with
            the provider (BR-04).
          </div>
        </>
      )}
    </AppShell>
  );
}
