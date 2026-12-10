// PROTOTYPE — throwaway. Question: "What should the watering screen look like?"
// Assumption: a plant-care app where the owner waters houseplants on a schedule.
// Three radically different variants, switched via ?variant=list|timeline|focus
// and the floating bottom bar. State is in memory only.
import { useEffect, useState, type CSSProperties } from "react";

type Plant = {
  id: string;
  name: string;
  room: string;
  emoji: string;
  everyDays: number;
  lastWateredDaysAgo: number;
  amount: string;
};

const SEED: Plant[] = [
  { id: "p1", name: "Monstera", room: "Living room", emoji: "🌿", everyDays: 7, lastWateredDaysAgo: 8, amount: "500 ml" },
  { id: "p2", name: "Fiddle Leaf Fig", room: "Living room", emoji: "🌳", everyDays: 10, lastWateredDaysAgo: 10, amount: "750 ml" },
  { id: "p3", name: "Pothos", room: "Kitchen", emoji: "🍃", everyDays: 5, lastWateredDaysAgo: 6, amount: "250 ml" },
  { id: "p4", name: "Snake Plant", room: "Bedroom", emoji: "🪴", everyDays: 21, lastWateredDaysAgo: 12, amount: "300 ml" },
  { id: "p5", name: "Basil", room: "Kitchen", emoji: "🌱", everyDays: 2, lastWateredDaysAgo: 2, amount: "100 ml" },
  { id: "p6", name: "Calathea", room: "Bedroom", emoji: "🌾", everyDays: 4, lastWateredDaysAgo: 3, amount: "200 ml" },
];

const dueIn = (p: Plant) => p.everyDays - p.lastWateredDaysAgo; // <0 overdue, 0 today

const VARIANTS = ["list", "timeline", "focus"] as const;
type Variant = (typeof VARIANTS)[number];
const LABELS: Record<Variant, string> = {
  list: "A · Checklist",
  timeline: "B · Week timeline",
  focus: "C · One at a time",
};

function useVariant(): [Variant, (v: Variant) => void] {
  const read = () => {
    const v = new URLSearchParams(location.search).get("variant") as Variant;
    return VARIANTS.includes(v) ? v : "list";
  };
  const [v, setV] = useState<Variant>(read);
  useEffect(() => {
    const on = () => setV(read());
    addEventListener("popstate", on);
    return () => removeEventListener("popstate", on);
  }, []);
  const set = (next: Variant) => {
    const url = new URL(location.href);
    url.searchParams.set("variant", next);
    history.pushState(null, "", url);
    setV(next);
  };
  return [v, set];
}

export function App() {
  const [variant, setVariant] = useVariant();
  const [plants, setPlants] = useState<Plant[]>(SEED);
  const [log, setLog] = useState<string[]>([]);

  const water = (id: string) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWateredDaysAgo: 0 } : p)));
    setLog((l) => [`Watered ${plants.find((p) => p.id === id)?.name}`, ...l]);
  };
  const snooze = (id: string) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWateredDaysAgo: p.lastWateredDaysAgo - 1 } : p)));
    setLog((l) => [`Snoozed ${plants.find((p) => p.id === id)?.name} 1 day`, ...l]);
  };
  const reset = () => {
    setPlants(SEED);
    setLog([]);
  };

  const props = { plants, water, snooze };

  return (
    <div style={s.page}>
      <div style={s.phone}>
        {variant === "list" && <ChecklistVariant {...props} />}
        {variant === "timeline" && <TimelineVariant {...props} />}
        {variant === "focus" && <FocusVariant {...props} />}
      </div>

      <StatePanel plants={plants} log={log} reset={reset} />

      <nav style={s.bar}>
        <span style={{ opacity: 0.6, marginRight: 8 }}>PROTOTYPE</span>
        {VARIANTS.map((v) => (
          <button
            key={v}
            onClick={() => setVariant(v)}
            style={{ ...s.barBtn, ...(v === variant ? s.barBtnOn : {}) }}
          >
            {LABELS[v]}
          </button>
        ))}
      </nav>
    </div>
  );
}

type VProps = { plants: Plant[]; water: (id: string) => void; snooze: (id: string) => void };

/* ---------- A: Checklist grouped by urgency ---------- */
function ChecklistVariant({ plants, water, snooze }: VProps) {
  const groups = [
    { title: "Overdue", items: plants.filter((p) => dueIn(p) < 0), color: "#c0392b" },
    { title: "Today", items: plants.filter((p) => dueIn(p) === 0), color: "#2471a3" },
    { title: "Coming up", items: plants.filter((p) => dueIn(p) > 0).sort((a, b) => dueIn(a) - dueIn(b)), color: "#7f8c8d" },
  ];
  const todo = groups[0].items.length + groups[1].items.length;
  return (
    <div style={{ padding: 20 }}>
      <h1 style={{ margin: "0 0 4px" }}>Watering</h1>
      <p style={{ margin: "0 0 20px", color: "#555" }}>
        {todo === 0 ? "All caught up 🎉" : `${todo} plant${todo > 1 ? "s" : ""} need water`}
      </p>
      {groups.map(
        (g) =>
          g.items.length > 0 && (
            <section key={g.title} style={{ marginBottom: 20 }}>
              <h3 style={{ color: g.color, fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>{g.title}</h3>
              {g.items.map((p) => (
                <div key={p.id} style={s.row}>
                  <span style={{ fontSize: 28 }}>{p.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: "#777" }}>
                      {p.room} · {p.amount} · {dueLabel(p)}
                    </div>
                  </div>
                  {dueIn(p) <= 0 ? (
                    <button style={s.check} onClick={() => water(p.id)} aria-label="Mark watered">
                      💧
                    </button>
                  ) : (
                    <button style={s.ghost} onClick={() => water(p.id)}>Water early</button>
                  )}
                  {dueIn(p) <= 0 && (
                    <button style={s.ghost} onClick={() => snooze(p.id)}>Snooze</button>
                  )}
                </div>
              ))}
            </section>
          ),
      )}
    </div>
  );
}

/* ---------- B: 7-day timeline, plants as rows ---------- */
function TimelineVariant({ plants, water }: VProps) {
  const days = Array.from({ length: 7 }, (_, i) => i);
  const names = ["Today", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <div style={{ padding: 16, background: "#0f2a1d", color: "#e8f5e9", minHeight: "100%" }}>
      <h1 style={{ margin: "0 0 16px", fontWeight: 300 }}>This week</h1>
      <div style={{ display: "grid", gridTemplateColumns: "110px repeat(7, 1fr)", gap: 4, fontSize: 12 }}>
        <div />
        {days.map((d) => (
          <div key={d} style={{ textAlign: "center", opacity: d === 0 ? 1 : 0.6, fontWeight: d === 0 ? 700 : 400 }}>
            {names[d]}
          </div>
        ))}
        {[...plants].sort((a, b) => dueIn(a) - dueIn(b)).map((p) => {
          const next = Math.max(0, dueIn(p));
          const overdue = dueIn(p) < 0;
          return [
            <div key={p.id + "n"} style={{ alignSelf: "center" }}>
              {p.emoji} {p.name}
            </div>,
            ...days.map((d) => {
              const hit = d === next || (d > next && (d - next) % p.everyDays === 0);
              return (
                <button
                  key={p.id + d}
                  disabled={!hit || d !== 0}
                  onClick={() => water(p.id)}
                  title={hit && d === 0 ? "Tap to water" : ""}
                  style={{
                    height: 36,
                    border: "none",
                    borderRadius: 8,
                    cursor: hit && d === 0 ? "pointer" : "default",
                    background: hit ? (overdue && d === 0 ? "#e74c3c" : d === 0 ? "#3498db" : "#2e5e45") : "#173826",
                    color: "white",
                  }}
                >
                  {hit ? (overdue && d === 0 ? "!" : "💧") : ""}
                </button>
              );
            }),
          ];
        })}
      </div>
      <p style={{ opacity: 0.6, fontSize: 12, marginTop: 16 }}>Tap a drop in “Today” to water. Red = overdue.</p>
    </div>
  );
}

/* ---------- C: Focus mode, one plant at a time ---------- */
function FocusVariant({ plants, water, snooze }: VProps) {
  const queue = plants.filter((p) => dueIn(p) <= 0).sort((a, b) => dueIn(a) - dueIn(b));
  const p = queue[0];
  if (!p)
    return (
      <div style={{ ...s.center, background: "#eafaf1" }}>
        <div style={{ fontSize: 80 }}>🎉</div>
        <h2>Everyone's watered</h2>
        <p style={{ color: "#555" }}>
          Next up: {[...plants].sort((a, b) => dueIn(a) - dueIn(b))[0].name} in{" "}
          {dueIn([...plants].sort((a, b) => dueIn(a) - dueIn(b))[0])} days
        </p>
      </div>
    );
  return (
    <div style={{ ...s.center, background: "linear-gradient(#e3f2fd, #fff)" }}>
      <div style={{ fontSize: 13, color: "#555" }}>
        {queue.length} left · {p.room}
      </div>
      <div style={{ fontSize: 140, lineHeight: 1.1 }}>{p.emoji}</div>
      <h1 style={{ margin: 0 }}>{p.name}</h1>
      <p style={{ fontSize: 22, margin: "8px 0" }}>Give {p.amount}</p>
      <p style={{ color: dueIn(p) < 0 ? "#c0392b" : "#555" }}>{dueLabel(p)}</p>
      <button style={s.bigBtn} onClick={() => water(p.id)}>💧 Watered</button>
      <button style={{ ...s.ghost, marginTop: 12 }} onClick={() => snooze(p.id)}>Soil still wet — skip a day</button>
    </div>
  );
}

function dueLabel(p: Plant) {
  const d = dueIn(p);
  if (d < 0) return `${-d} day${d < -1 ? "s" : ""} overdue`;
  if (d === 0) return "due today";
  return `in ${d} day${d > 1 ? "s" : ""}`;
}

function StatePanel({ plants, log, reset }: { plants: Plant[]; log: string[]; reset: () => void }) {
  return (
    <aside style={s.state}>
      <strong>State</strong> <button onClick={reset}>reset</button>
      <table style={{ fontSize: 11, marginTop: 8, borderCollapse: "collapse" }}>
        <tbody>
          {plants.map((p) => (
            <tr key={p.id}>
              <td style={{ paddingRight: 8 }}>{p.name}</td>
              <td style={{ paddingRight: 8 }}>every {p.everyDays}d</td>
              <td>{dueLabel(p)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 8, fontSize: 11, opacity: 0.7 }}>
        {log.slice(0, 5).map((l, i) => (
          <div key={i}>• {l}</div>
        ))}
      </div>
    </aside>
  );
}

const s: Record<string, CSSProperties> = {
  page: { fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: "#ddd", display: "flex", gap: 24, padding: 24, paddingBottom: 90, boxSizing: "border-box", alignItems: "flex-start", justifyContent: "center", flexWrap: "wrap" },
  phone: { width: 390, height: 760, background: "white", borderRadius: 32, overflow: "auto", boxShadow: "0 10px 40px rgba(0,0,0,.2)" },
  row: { display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee" },
  check: { width: 44, height: 44, borderRadius: 22, border: "2px solid #3498db", background: "white", fontSize: 20, cursor: "pointer" },
  ghost: { border: "1px solid #ccc", background: "white", borderRadius: 8, padding: "6px 10px", fontSize: 12, cursor: "pointer" },
  center: { minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24, boxSizing: "border-box" },
  bigBtn: { marginTop: 24, width: "100%", padding: 18, fontSize: 20, border: "none", borderRadius: 16, background: "#3498db", color: "white", cursor: "pointer" },
  state: { width: 280, background: "#fff", borderRadius: 12, padding: 12, fontSize: 12 },
  bar: { position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", background: "#222", color: "white", padding: 8, borderRadius: 999, display: "flex", gap: 6, alignItems: "center", fontSize: 12, boxShadow: "0 4px 20px rgba(0,0,0,.3)" },
  barBtn: { background: "transparent", color: "white", border: "1px solid #555", borderRadius: 999, padding: "6px 12px", cursor: "pointer", whiteSpace: "nowrap" },
  barBtnOn: { background: "white", color: "#222" },
};
