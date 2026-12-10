// PROTOTYPE: throwaway. Three structurally different watering-schedule screens,
// switchable via ?variant=A|B|C and the floating bar (or ← / → keys).
// Assumption: a houseplant app; each plant waters every N days. State is in memory only.
import { useEffect, useState } from "react";

type Plant = { id: string; name: string; emoji: string; room: string; everyDays: number; lastWatered: number };

const DAY = 0; // "today" is day 0; lastWatered is a day offset (negative = past)
const seed: Plant[] = [
  { id: "1", name: "Monstera", emoji: "🌿", room: "Living room", everyDays: 7, lastWatered: -8 },
  { id: "2", name: "Fiddle-leaf fig", emoji: "🌳", room: "Living room", everyDays: 7, lastWatered: -7 },
  { id: "3", name: "Snake plant", emoji: "🪴", room: "Bedroom", everyDays: 14, lastWatered: -5 },
  { id: "4", name: "Pothos", emoji: "🍃", room: "Kitchen", everyDays: 5, lastWatered: -4 },
  { id: "5", name: "Calathea", emoji: "🌱", room: "Bathroom", everyDays: 3, lastWatered: -3 },
  { id: "6", name: "Cactus", emoji: "🌵", room: "Office", everyDays: 21, lastWatered: -2 },
];

const nextDue = (p: Plant) => p.lastWatered + p.everyDays;
const dueIn = (p: Plant) => nextDue(p) - DAY;
const dueLabel = (n: number) => (n < 0 ? `${-n}d overdue` : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);
const weekday = (offset: number) =>
  new Date(Date.now() + offset * 86400000).toLocaleDateString(undefined, { weekday: "short", day: "numeric" });

type Props = { plants: Plant[]; water: (id: string) => void; setEvery: (id: string, d: number) => void };

// ---------- A: Today checklist ----------
function VariantA({ plants, water }: Props) {
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const now = sorted.filter((p) => dueIn(p) <= 0);
  const later = sorted.filter((p) => dueIn(p) > 0);
  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: 20 }}>
      <h1 style={{ fontSize: 28, margin: "8px 0" }}>Water today</h1>
      <p style={{ color: "#666", marginTop: 0 }}>{now.length ? `${now.length} plants are thirsty` : "All caught up 🎉"}</p>
      {now.map((p) => (
        <button key={p.id} onClick={() => water(p.id)}
          style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: 16, marginBottom: 10, border: "2px solid #2b7a4b", borderRadius: 14, background: "#eef8f1", fontSize: 17, cursor: "pointer", textAlign: "left" }}>
          <span style={{ fontSize: 30 }}>{p.emoji}</span>
          <span style={{ flex: 1 }}><b>{p.name}</b><br /><small style={{ color: dueIn(p) < 0 ? "#b33" : "#2b7a4b" }}>{dueLabel(dueIn(p))} · {p.room}</small></span>
          <span style={{ fontSize: 24 }}>💧</span>
        </button>
      ))}
      <h3 style={{ color: "#888", marginTop: 28 }}>Coming up</h3>
      {later.map((p) => (
        <div key={p.id} style={{ display: "flex", gap: 10, padding: "8px 4px", borderBottom: "1px solid #eee", color: "#555" }}>
          <span>{p.emoji}</span><span style={{ flex: 1 }}>{p.name}</span><span>{dueLabel(dueIn(p))}</span>
        </div>
      ))}
    </div>
  );
}

// ---------- B: Two-week calendar grid ----------
function VariantB({ plants, water }: Props) {
  const days = Array.from({ length: 14 }, (_, i) => i);
  const on = (p: Plant, d: number) => {
    const n = dueIn(p);
    if (d === 0 && n <= 0) return "due";
    return d > 0 && d >= n && (d - n) % p.everyDays === 0 ? "plan" : "";
  };
  return (
    <div style={{ padding: 20, overflowX: "auto" }}>
      <h1 style={{ fontSize: 24 }}>Watering schedule: next 2 weeks</h1>
      <table style={{ borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 6 }}>Plant</th>
            {days.map((d) => (
              <th key={d} style={{ padding: 6, minWidth: 44, background: d === 0 ? "#fff4d6" : undefined, fontWeight: d === 0 ? 700 : 400 }}>{weekday(d)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {plants.map((p) => (
            <tr key={p.id} style={{ borderTop: "1px solid #eee" }}>
              <td style={{ padding: 6, whiteSpace: "nowrap" }}>{p.emoji} {p.name} <small style={{ color: "#999" }}>every {p.everyDays}d</small></td>
              {days.map((d) => {
                const s = on(p, d);
                return (
                  <td key={d} style={{ textAlign: "center", background: d === 0 ? "#fff4d6" : undefined }}>
                    {s === "due" && <button onClick={() => water(p.id)} title="Mark watered" style={{ border: "none", background: dueIn(p) < 0 ? "#f3c1c1" : "#bfe3cc", borderRadius: 8, padding: "4px 8px", cursor: "pointer" }}>💧</button>}
                    {s === "plan" && <span style={{ opacity: 0.45 }}>💧</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ color: "#888" }}>Solid drops today are tappable; faded drops are planned. Red means overdue.</p>
    </div>
  );
}

// ---------- C: Per-plant rhythm cards with thirst meter + editable interval ----------
function VariantC({ plants, water, setEvery }: Props) {
  const rooms = [...new Set(plants.map((p) => p.room))];
  return (
    <div style={{ padding: 20, background: "#1d2420", minHeight: "100vh", color: "#e8efe9" }}>
      <h1 style={{ fontSize: 24 }}>Plants by room</h1>
      {rooms.map((r) => (
        <section key={r}>
          <h3 style={{ color: "#8fb79b", textTransform: "uppercase", fontSize: 12, letterSpacing: 1 }}>{r}</h3>
          {plants.filter((p) => p.room === r).map((p) => {
            const since = DAY - p.lastWatered;
            const thirst = Math.min(1, since / p.everyDays);
            const over = dueIn(p) < 0;
            return (
              <div key={p.id} style={{ display: "grid", gridTemplateColumns: "40px 1fr auto", gap: 12, alignItems: "center", padding: 12, marginBottom: 8, background: "#27302b", borderRadius: 10 }}>
                <span style={{ fontSize: 28 }}>{p.emoji}</span>
                <div>
                  <b>{p.name}</b> <small style={{ color: "#9aa" }}>watered {since === 0 ? "today" : `${since}d ago`}</small>
                  <div style={{ height: 8, background: "#3a4540", borderRadius: 4, margin: "6px 0" }}>
                    <div style={{ width: `${(1 - thirst) * 100}%`, height: "100%", borderRadius: 4, background: over ? "#e06060" : thirst > 0.75 ? "#e0b050" : "#4fb3d9" }} />
                  </div>
                  <small>
                    Every{" "}
                    <button onClick={() => setEvery(p.id, Math.max(1, p.everyDays - 1))} style={btn}>−</button>
                    {" "}{p.everyDays} days{" "}
                    <button onClick={() => setEvery(p.id, p.everyDays + 1)} style={btn}>+</button>
                    {" · "}<span style={{ color: over ? "#e06060" : "#9aa" }}>{dueLabel(dueIn(p))}</span>
                  </small>
                </div>
                <button onClick={() => water(p.id)} style={{ padding: "10px 14px", borderRadius: 999, border: "none", background: "#4fb3d9", color: "#0d1a20", fontWeight: 700, cursor: "pointer" }}>Water</button>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
const btn = { background: "#3a4540", color: "#e8efe9", border: "none", borderRadius: 4, width: 22, cursor: "pointer" } as const;

// ---------- switcher ----------
const VARIANTS = [
  { key: "A", name: "Today checklist", C: VariantA },
  { key: "B", name: "2-week calendar", C: VariantB },
  { key: "C", name: "Plants by room + thirst meter", C: VariantC },
];

export function App() {
  const [plants, setPlants] = useState(seed);
  const [v, setV] = useState(() => {
    const k = new URLSearchParams(location.search).get("variant");
    return Math.max(0, VARIANTS.findIndex((x) => x.key === k));
  });
  const go = (d: number) => setV((i) => (i + d + VARIANTS.length) % VARIANTS.length);

  useEffect(() => {
    const u = new URL(location.href);
    u.searchParams.set("variant", VARIANTS[v].key);
    history.replaceState(null, "", u);
  }, [v]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,[contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const water = (id: string) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: DAY } : p)));
  const setEvery = (id: string, d: number) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, everyDays: d } : p)));
  const { C, key, name } = VARIANTS[v];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", paddingBottom: 80 }}>
      <C plants={plants} water={water} setEvery={setEvery} />
      <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 12, padding: "8px 14px", background: "#111", color: "#fff", borderRadius: 999, boxShadow: "0 4px 16px rgba(0,0,0,.35)", fontSize: 14, zIndex: 10 }}>
        <button onClick={() => go(-1)} style={sw}>←</button>
        <span>{key} ({name})</span>
        <button onClick={() => go(1)} style={sw}>→</button>
        <button onClick={() => setPlants(seed)} style={{ ...sw, fontSize: 12, width: "auto", padding: "0 8px" }}>reset</button>
      </div>
    </div>
  );
}
const sw = { background: "#333", color: "#fff", border: "none", borderRadius: 999, width: 28, height: 28, cursor: "pointer" } as const;
