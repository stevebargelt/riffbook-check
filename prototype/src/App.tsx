// PROTOTYPE: throwaway. Three variants of the watering screen, switchable via ?variant=A|B|C
// (or the floating bar / ← → keys). Assumption: a houseplant-watering tracker. State is in memory only.
import { useEffect, useState } from "react";

type Plant = {
  id: string;
  name: string;
  room: string;
  emoji: string;
  everyDays: number;
  lastWatered: number; // days ago
  snoozed?: boolean;
};

const SEED: Plant[] = [
  { id: "1", name: "Monstera", room: "Living room", emoji: "🌿", everyDays: 7, lastWatered: 9 },
  { id: "2", name: "Fiddle-leaf fig", room: "Living room", emoji: "🌳", everyDays: 7, lastWatered: 7 },
  { id: "3", name: "Pothos", room: "Kitchen", emoji: "🍃", everyDays: 5, lastWatered: 5 },
  { id: "4", name: "Snake plant", room: "Bedroom", emoji: "🪴", everyDays: 14, lastWatered: 11 },
  { id: "5", name: "Basil", room: "Kitchen", emoji: "🌱", everyDays: 2, lastWatered: 3 },
  { id: "6", name: "Peace lily", room: "Office", emoji: "🌸", everyDays: 6, lastWatered: 2 },
];

const dueIn = (p: Plant) => p.everyDays - p.lastWatered; // <0 overdue, 0 today
const dueLabel = (d: number) =>
  d < 0 ? `${-d}d overdue` : d === 0 ? "Due today" : d === 1 ? "Tomorrow" : `In ${d}d`;
const moisture = (p: Plant) => Math.max(0, Math.min(1, 1 - p.lastWatered / p.everyDays));

type Api = {
  plants: Plant[];
  water: (id: string) => void;
  snooze: (id: string) => void;
  waterAll: (ids: string[]) => void;
};

// ---------- Variant A: "Today" checklist, grouped by urgency ----------
function VariantA({ plants, water, waterAll }: Api) {
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const groups: [string, Plant[]][] = [
    ["Overdue", sorted.filter((p) => dueIn(p) < 0)],
    ["Today", sorted.filter((p) => dueIn(p) === 0)],
    ["Coming up", sorted.filter((p) => dueIn(p) > 0)],
  ];
  const dueNow = sorted.filter((p) => dueIn(p) <= 0);
  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: 20, fontFamily: "system-ui" }}>
      <h1 style={{ margin: 0 }}>Watering</h1>
      <p style={{ color: "#666", marginTop: 4 }}>
        {dueNow.length ? `${dueNow.length} plants need water` : "All caught up 🎉"}
      </p>
      {dueNow.length > 1 && (
        <button onClick={() => waterAll(dueNow.map((p) => p.id))} style={btn("#2563eb")}>
          Water all {dueNow.length}
        </button>
      )}
      {groups.map(([title, list]) =>
        list.length ? (
          <section key={title} style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 13, textTransform: "uppercase", color: title === "Overdue" ? "#dc2626" : "#888" }}>
              {title}
            </h3>
            {list.map((p) => (
              <label
                key={p.id}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee" }}
              >
                <input type="checkbox" checked={false} onChange={() => water(p.id)} style={{ width: 22, height: 22 }} />
                <span style={{ fontSize: 24 }}>{p.emoji}</span>
                <span style={{ flex: 1 }}>
                  <b>{p.name}</b>
                  <br />
                  <small style={{ color: "#888" }}>{p.room}</small>
                </span>
                <small style={{ color: dueIn(p) < 0 ? "#dc2626" : "#666" }}>{dueLabel(dueIn(p))}</small>
              </label>
            ))}
          </section>
        ) : null,
      )}
    </div>
  );
}

// ---------- Variant B: room map of moisture gauges ----------
function VariantB({ plants, water }: Api) {
  const rooms = [...new Set(plants.map((p) => p.room))];
  return (
    <div style={{ padding: 20, fontFamily: "system-ui", background: "#0f172a", minHeight: "100vh", color: "#e2e8f0" }}>
      <h1 style={{ margin: "0 0 16px" }}>💧 Moisture</h1>
      {rooms.map((room) => (
        <div key={room} style={{ marginBottom: 24 }}>
          <h3 style={{ color: "#94a3b8", margin: "0 0 8px" }}>{room}</h3>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {plants
              .filter((p) => p.room === room)
              .map((p) => {
                const m = moisture(p);
                const color = m === 0 ? "#ef4444" : m < 0.3 ? "#f59e0b" : "#38bdf8";
                return (
                  <button
                    key={p.id}
                    onClick={() => water(p.id)}
                    title="Tap to water"
                    style={{ width: 90, background: "#1e293b", border: "none", borderRadius: 14, padding: 10, color: "inherit", cursor: "pointer" }}
                  >
                    <div style={{ height: 110, background: "#334155", borderRadius: 10, position: "relative", overflow: "hidden" }}>
                      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${m * 100}%`, background: color, transition: "height .5s" }} />
                      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 32 }}>{p.emoji}</div>
                    </div>
                    <div style={{ fontSize: 12, marginTop: 6 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color }}>{Math.round(m * 100)}%</div>
                  </button>
                );
              })}
          </div>
        </div>
      ))}
      <p style={{ color: "#64748b", fontSize: 12 }}>Tap a gauge to water it.</p>
    </div>
  );
}

// ---------- Variant C: one plant at a time, guided round ----------
function VariantC({ plants, water, snooze }: Api) {
  const queue = plants.filter((p) => dueIn(p) <= 0 && !p.snoozed).sort((a, b) => dueIn(a) - dueIn(b));
  const total = plants.filter((p) => dueIn(p) <= 0 || p.snoozed).length;
  const p = queue[0];
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "system-ui", background: "#f0fdf4", padding: 20, textAlign: "center" }}>
      <div style={{ fontSize: 13, color: "#15803d" }}>
        Watering round · {total - queue.length} of {total}
      </div>
      {p ? (
        <>
          <div style={{ fontSize: 120, margin: "20px 0" }}>{p.emoji}</div>
          <h1 style={{ margin: 0 }}>{p.name}</h1>
          <p style={{ color: "#555" }}>
            {p.room} · every {p.everyDays} days · <b style={{ color: dueIn(p) < 0 ? "#dc2626" : "#555" }}>{dueLabel(dueIn(p))}</b>
          </p>
          <button onClick={() => water(p.id)} style={{ ...btn("#16a34a"), fontSize: 22, padding: "18px 60px", borderRadius: 40 }}>
            💧 Watered
          </button>
          <button onClick={() => snooze(p.id)} style={{ marginTop: 12, background: "none", border: "none", color: "#555", textDecoration: "underline", cursor: "pointer" }}>
            Soil still damp, skip for a day
          </button>
        </>
      ) : (
        <>
          <div style={{ fontSize: 100, margin: 20 }}>✅</div>
          <h1>Round done</h1>
          <p style={{ color: "#555" }}>
            Next up: {[...plants].sort((a, b) => dueIn(a) - dueIn(b))[0]?.name}
          </p>
        </>
      )}
    </div>
  );
}

const btn = (bg: string) => ({
  background: bg, color: "white", border: "none", borderRadius: 10, padding: "12px 18px", fontSize: 16, cursor: "pointer",
});

const VARIANTS = [
  { key: "A", name: "Today checklist", C: VariantA },
  { key: "B", name: "Moisture gauges by room", C: VariantB },
  { key: "C", name: "One-at-a-time round", C: VariantC },
];

export function App() {
  const [plants, setPlants] = useState(SEED);
  const [variant, setVariant] = useState(() => new URLSearchParams(location.search).get("variant") ?? "A");
  const [showState, setShowState] = useState(false);

  const idx = Math.max(0, VARIANTS.findIndex((v) => v.key === variant));
  const go = (d: number) => {
    const next = VARIANTS[(idx + d + VARIANTS.length) % VARIANTS.length].key;
    const url = new URL(location.href);
    url.searchParams.set("variant", next);
    history.replaceState(null, "", url);
    setVariant(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input[type=text], textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const api: Api = {
    plants,
    water: (id) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: 0, snoozed: false } : p))),
    snooze: (id) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, snoozed: true } : p))),
    waterAll: (ids) => setPlants((ps) => ps.map((p) => (ids.includes(p.id) ? { ...p, lastWatered: 0 } : p))),
  };
  const V = VARIANTS[idx];

  return (
    <>
      <V.C {...api} />
      <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 10, background: "#111", color: "#fff", padding: "8px 14px", borderRadius: 999, boxShadow: "0 4px 16px rgba(0,0,0,.3)", fontFamily: "system-ui", fontSize: 14, zIndex: 1000 }}>
        <button onClick={() => go(-1)} style={pill}>←</button>
        <span>{V.key} ({V.name})</span>
        <button onClick={() => go(1)} style={pill}>→</button>
        <button onClick={() => setPlants(SEED)} style={pill} title="Reset plants">↺</button>
        <button onClick={() => setShowState((s) => !s)} style={pill} title="Show state">{"{}"}</button>
      </div>
      {showState && (
        <pre style={{ position: "fixed", top: 10, right: 10, background: "rgba(0,0,0,.85)", color: "#a7f3d0", fontSize: 11, padding: 10, borderRadius: 8, maxHeight: "70vh", overflow: "auto", zIndex: 1000 }}>
          {JSON.stringify(plants.map((p) => ({ name: p.name, due: dueLabel(dueIn(p)), snoozed: !!p.snoozed })), null, 1)}
        </pre>
      )}
    </>
  );
}

const pill = { background: "#333", color: "#fff", border: "none", borderRadius: 999, padding: "4px 10px", cursor: "pointer" };
