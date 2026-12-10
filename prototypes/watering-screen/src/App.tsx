// PROTOTYPE — throwaway. Watering schedule screen for one person's houseplants.
// Assumption (not yet confirmed): each plant repeats "every N days" from its last watering.
// Variants switch via ?v=A|B|C and the bottom bar. State is in memory only.
import { useState } from "react";

type Plant = { id: number; name: string; emoji: string; room: string; everyDays: number; lastWatered: number };

const DAY = 86400000;
const today = new Date(new Date().toDateString()).getTime();
const seed: Plant[] = [
  { id: 1, name: "Monstera", emoji: "🌿", room: "Living room", everyDays: 7, lastWatered: today - 8 * DAY },
  { id: 2, name: "Fiddle-leaf fig", emoji: "🌳", room: "Living room", everyDays: 10, lastWatered: today - 10 * DAY },
  { id: 3, name: "Calathea", emoji: "🌱", room: "Bathroom", everyDays: 4, lastWatered: today - 4 * DAY },
  { id: 4, name: "Pothos", emoji: "🍃", room: "Bedroom", everyDays: 7, lastWatered: today - 6 * DAY },
  { id: 5, name: "Snake plant", emoji: "🪴", room: "Bedroom", everyDays: 14, lastWatered: today - 5 * DAY },
  { id: 6, name: "Cactus", emoji: "🌵", room: "Office", everyDays: 21, lastWatered: today - 2 * DAY },
];

const dueIn = (p: Plant) => Math.round((p.lastWatered + p.everyDays * DAY - today) / DAY);
const dueLabel = (d: number) => (d < 0 ? `${-d}d overdue` : d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`);
const dueColor = (d: number) => (d < 0 ? "#b3261e" : d === 0 ? "#2e7d32" : "#555");
const fmt = (t: number) => new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

const VARIANTS = ["A", "B", "C"] as const;
const NAMES: Record<string, string> = { A: "Plant list, edit in row", B: "Today checklist", C: "Two-week calendar" };

export function App() {
  const [plants, setPlants] = useState(seed);
  const [v, setV] = useState<string>(() => new URLSearchParams(location.search).get("v") ?? "A");
  const water = (id: number) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: today } : p)));
  const setEvery = (id: number, n: number) =>
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, everyDays: Math.max(1, n) } : p)));
  const go = (d: number) => {
    const next = VARIANTS[(VARIANTS.indexOf(v as any) + d + VARIANTS.length) % VARIANTS.length];
    history.replaceState(null, "", `?v=${next}`);
    setV(next);
  };
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 560, margin: "0 auto", padding: "32px 16px 120px" }}>
      {v === "A" && <ListEdit plants={sorted} water={water} setEvery={setEvery} />}
      {v === "B" && <Today plants={sorted} water={water} />}
      {v === "C" && <Calendar plants={sorted} />}

      <details style={{ marginTop: 32, fontSize: 12, color: "#666" }}>
        <summary>State</summary>
        <pre>{JSON.stringify(plants.map((p) => ({ name: p.name, everyDays: p.everyDays, last: fmt(p.lastWatered), dueIn: dueIn(p) })), null, 1)}</pre>
      </details>

      <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#111", color: "#fff", borderRadius: 40, padding: "8px 12px", display: "flex", gap: 12, alignItems: "center" }}>
        <button style={pill} onClick={() => go(-1)}>←</button>
        <span>{v} ({NAMES[v]})</span>
        <button style={pill} onClick={() => go(1)}>→</button>
        <button style={pill} onClick={() => setPlants(seed)}>reset</button>
      </div>
    </div>
  );
}

const pill: React.CSSProperties = { background: "#333", color: "#fff", border: 0, borderRadius: 20, padding: "6px 12px", cursor: "pointer", fontSize: 16 };

function ListEdit({ plants, water, setEvery }: { plants: Plant[]; water: (id: number) => void; setEvery: (id: number, n: number) => void }) {
  return (
    <>
      <h1 style={{ margin: 0 }}>Watering schedule</h1>
      <p style={{ color: "#666" }}>Every plant, soonest first. Change how often right in the row.</p>
      {plants.map((p) => {
        const d = dueIn(p);
        return (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0", borderBottom: "1px solid #eee" }}>
            <span style={{ fontSize: 28 }}>{p.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ color: dueColor(d), fontSize: 14 }}>{dueLabel(d)} · {fmt(p.lastWatered + p.everyDays * DAY)}</div>
            </div>
            <label style={{ fontSize: 14, color: "#444", display: "flex", alignItems: "center", gap: 4 }}>
              every
              <button style={step} onClick={() => setEvery(p.id, p.everyDays - 1)}>−</button>
              <b style={{ minWidth: 20, textAlign: "center" }}>{p.everyDays}</b>
              <button style={step} onClick={() => setEvery(p.id, p.everyDays + 1)}>+</button>
              days
            </label>
            <button title="Watered today" style={{ ...step, fontSize: 20, width: 40 }} onClick={() => water(p.id)}>💧</button>
          </div>
        );
      })}
    </>
  );
}
const step: React.CSSProperties = { border: "1px solid #ccc", background: "#fff", borderRadius: 8, width: 28, height: 28, cursor: "pointer" };

function Today({ plants, water }: { plants: Plant[]; water: (id: number) => void }) {
  const due = plants.filter((p) => dueIn(p) <= 0);
  const later = plants.filter((p) => dueIn(p) > 0);
  return (
    <>
      <h1 style={{ margin: 0 }}>Water today</h1>
      <p style={{ color: "#666" }}>{due.length ? `${due.length} plants are thirsty` : "All watered 🎉"}</p>
      {due.map((p) => (
        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, border: "2px solid #3a7d4a", background: "#f0f7f1", borderRadius: 14, padding: 16, marginBottom: 12 }}>
          <span style={{ fontSize: 28 }}>{p.emoji}</span>
          <div style={{ flex: 1 }}>
            <b>{p.name}</b>
            <div style={{ color: dueColor(dueIn(p)) }}>{dueLabel(dueIn(p))} · {p.room}</div>
          </div>
          <button style={{ ...step, fontSize: 20, width: 40, height: 40 }} onClick={() => water(p.id)}>💧</button>
        </div>
      ))}
      <h3 style={{ color: "#888" }}>Coming up</h3>
      {later.map((p) => (
        <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #eee" }}>
          <span>{p.emoji} {p.name}</span><span style={{ color: "#555" }}>{dueLabel(dueIn(p))}</span>
        </div>
      ))}
    </>
  );
}

function Calendar({ plants }: { plants: Plant[] }) {
  const days = Array.from({ length: 14 }, (_, i) => today + i * DAY);
  const on = (t: number) =>
    plants.filter((p) => {
      const off = Math.round((t - p.lastWatered) / DAY);
      return (off > 0 && off % p.everyDays === 0) || (t === today && dueIn(p) < 0);
    });
  return (
    <>
      <h1 style={{ margin: 0 }}>Next two weeks</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginTop: 16 }}>
        {days.map((t) => (
          <div key={t} style={{ border: "1px solid #ddd", borderRadius: 8, minHeight: 80, padding: 6, background: t === today ? "#f0f7f1" : "#fff" }}>
            <div style={{ fontSize: 11, color: "#888" }}>{new Date(t).toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}</div>
            {on(t).map((p) => <div key={p.id} title={p.name} style={{ fontSize: 20 }}>{p.emoji}</div>)}
          </div>
        ))}
      </div>
    </>
  );
}
