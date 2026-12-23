import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { apiRequest } from "../services/api";

const DEFAULT_PHASES = [
  {
    phase: "J-30 · Coordination & Contrats",
    tasks: [
      { id: "j30-1", label: "Confirmer les disponibilités et acomptes des prestataires retenus" },
      { id: "j30-2", label: "Valider le plan de salle, l'accès livraison et la régie technique" },
      { id: "j30-3", label: "Vérifier les contraintes extérieures et le plan de repli météo" },
    ],
  },
  {
    phase: "J-7 · Logistique & Catering",
    tasks: [
      { id: "j7-1", label: "Figer le nombre définitif d'invités et régimes alimentaires" },
      { id: "j7-2", label: "Confirmer les horaires d'arrivée, montage et contacts d'urgence" },
      { id: "j7-3", label: "Imprimer la checklist terrain et les bons de livraison" },
    ],
  },
  {
    phase: "Jour J · Déroulé & Clôture",
    tasks: [
      { id: "jj-1", label: "Contrôler l'installation traiteur, sonorisation et signalétique" },
      { id: "jj-2", label: "Suivre l'accueil des invités et les transitions du programme" },
      { id: "jj-3", label: "Valider le démontage, l'état des lieux et le solde prestataires" },
    ],
  },
];

function normalizePlan(payload) {
  const data = payload?.data?.plan || payload?.plan || payload?.data || payload || {};
  const rawPhases = Array.isArray(data?.phases)
    ? data.phases
    : Array.isArray(data?.checklist)
      ? data.checklist
      : Array.isArray(data?.sections)
        ? data.sections
        : null;

  if (!rawPhases || rawPhases.length === 0) {
    return DEFAULT_PHASES;
  }

  return rawPhases.map((sec, sIdx) => ({
    phase: sec.phase || sec.title || sec.name || `Phase ${sIdx + 1}`,
    tasks: (Array.isArray(sec.tasks) ? sec.tasks : sec.items || []).map((t, tIdx) =>
      typeof t === "string"
        ? { id: `p${sIdx}-t${tIdx}`, label: t, checked: false }
        : {
            id: String(t.id ?? `p${sIdx}-t${tIdx}`),
            label: t.label || t.title || t.task || "",
            checked: Boolean(t.checked ?? t.done ?? t.completed),
          }
    ),
  }));
}

export function PlanPage() {
  const { id } = useParams();
  const storageKey = `eventplan_checklist_${id || "default"}`;

  const [phases, setPhases] = useState(DEFAULT_PHASES);
  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [eventTitle, setEventTitle] = useState(`Configuration #${id || "—"}`);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPlan() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(`/configurations/${id}/plan`);
        if (!active) return;

        const normalized = normalizePlan(res);
        setPhases(normalized);

        const title =
          res?.data?.configuration?.title ||
          res?.configuration?.title ||
          res?.title;
        if (title) setEventTitle(title);

        const serverChecked = [];
        normalized.forEach((sec) => {
          sec.tasks.forEach((task) => {
            if (task.checked) serverChecked.push(task.id);
          });
        });

        if (serverChecked.length > 0) {
          setCheckedIds((prev) => Array.from(new Set([...prev, ...serverChecked])));
        }
      } catch (err) {
        if (!active) return;
        setError(
          err?.message ||
            "Plan API indisponible : affichage de la trame organisationnelle par défaut."
        );
        setPhases(DEFAULT_PHASES);
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) {
      loadPlan();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id]);

  const toggleTask = (taskId) => {
    setCheckedIds((prev) => {
      const next = prev.includes(taskId)
        ? prev.filter((item) => item !== taskId)
        : [...prev, taskId];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const stats = useMemo(() => {
    const total = phases.reduce((acc, sec) => acc + sec.tasks.length, 0);
    const done = phases.reduce(
      (acc, sec) =>
        acc + sec.tasks.filter((task) => checkedIds.includes(task.id)).length,
      0
    );
    return { total, done };
  }, [phases, checkedIds]);

  return (
    <AppShell
      screenId="W-08 · OrganizationalPlanView"
      useCase="D-Day checklist & printable run-of-show"
    >
      <div className="card workspace-header">
        <div>
          <h1 className="workspace-title" style={{ fontSize: 22 }}>
            Organizational Plan · {eventTitle}
          </h1>
          <div className="workspace-muted">
            Progression :{" "}
            <span className="cell-mono">
              {stats.done}/{stats.total}
            </span>{" "}
            actions validées
          </div>
        </div>

        <div className="workspace-tabs no-print">
          <Link className="btn btn-sm" to={`/configurations/${id}`}>
            Back to report
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => window.print()}
          >
            Print checklist
          </button>
        </div>
      </div>

      {error && (
        <div className="notice-amber workspace-banner" role="status">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card">
          <p className="workspace-muted">Chargement du plan organisationnel...</p>
        </div>
      ) : (
        phases.map((section) => (
          <section className="card" key={section.phase}>
            <h2 className="workspace-section-title workspace-section-header">
              {section.phase}
            </h2>

            <div className="workspace-form">
              {section.tasks.map((task) => {
                const isChecked = checkedIds.includes(task.id);
                return (
                  <label className="check-row" key={task.id}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span
                      style={{
                        textDecoration: isChecked ? "line-through" : "none",
                        color: isChecked ? "var(--text-muted)" : "var(--text-main)",
                      }}
                    >
                      {task.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        ))
      )}

      <div className="notice-amber workspace-footer-note">
        Les estimations et checklists restent indicatives tant que les contrats prestataires ne sont pas confirmés (BR-04).
      </div>
    </AppShell>
  );
}