// PROTOTYPE, throwaway. Question: what should the watering screen look like?
// Three structurally different variants on one page, switchable via ?variant=A|B|C
// (bottom bar or ←/→ keys). All state is in memory; "watering" only edits local state.
import { useEffect, useState, type CSSProperties } from "react";

type Plant = {
  id: string;
  name: string;
  room: string;
  emoji: string;
  everyDays: number; // watering interval
  lastWateredDaysAgo: number;
  amount: string;
  note?: string;
};

const SEED: Plant[] = [
  { id: "1", name: "Monstera", room: "Living room", emoji: "🌿", everyDays: 7, lastWateredDaysAgo: 9, amount: "500 ml", note: "Top 2in of soil dry" },
  { id: "2", name: "Fiddle-leaf fig", room: "Living room", emoji: "🌳", everyDays: 10, lastWateredDaysAgo: 10, amount: "750 ml" },
  { id: "3", name: "Pothos", room: "Kitchen", emoji: "🍃", everyDays: 5, lastWateredDaysAgo: 6, amount: "250 ml" },
  { id: "4", name: "Basil", room: "Kitchen", emoji: "🌱", everyDays: 2, lastWateredDaysAgo: 2, amount: "150 ml", note: "Water at the base" },
  { id: "5", name: "Snake plant", room: "Bedroom", emoji: "🪴", everyDays: 21, lastWateredDaysAgo: 8, amount: "300 ml" },
  { id: "6", name: "Calathea", room: "Bedroom", emoji: "🌾", everyDays: 4, lastWateredDaysAgo: 3, amount: "200 ml", note: "Filtered water only" },
  { id: "7", name: "Aloe", room: "Office", emoji: "🌵", everyDays: 14, lastWateredDaysAgo: 2, amount: "100 ml" },
];

const dueIn = (p: Plant) => p.everyDays - p.lastWateredDaysAgo; // <0 overdue, 0 today
const thirst = (p: Plant) => Math.min(1, p.lastWateredDaysAgo / p.everyDays); // 0 fresh .. 1 due
const dueLabel = (d: number) =>
  d < 0 ? `${-d} day${d === -1 ? "" : "s"} overdue` : d === 0 ? "Due today" : `In ${d} day${d === 1 ? "" : "s"}`;

type Actions = {
  plants: Plant[];
  water: (id: string) => void;
  snooze: (id: string) => void;
};

// ───────────────────────── Variant A: Today checklist ─────────────────────────
// Urgency-sorted list grouped Overdue / Today / Coming up. Primary affordance: a check per row.
function VariantA({ plants, water }: Actions) {
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const groups: [string, Plant[]][] = [
    ["Overdue", sorted.filter((p) => dueIn(p) < 0)],
    ["Today", sorted.filter((p) => dueIn(p) === 0)],
    ["Coming up", sorted.filter((p) => dueIn(p) > 0)],
  ];
  const dueCount = groups[0][1].length + groups[1][1].length;
  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "24px 16px 120px", fontFamily: "system-ui" }}>
      <h1 style={{ margin: 0, fontSize: 28 }}>Watering check</h1>
      <p style={{ color: "#666", marginTop: 4 }}>
        {dueCount === 0 ? "All caught up 🎉" : `${dueCount} plant${dueCount === 1 ? "" : "s"} need water`}
      </p>
      {groups.map(([title, list]) =>
        list.length === 0 ? null : (
          <section key={title} style={{ marginTop: 20 }}>
            <h2 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: 1, color: title === "Overdue" ? "#c0392b" : "#888" }}>
              {title}
            </h2>
            {list.map((p) => {
              const d = dueIn(p);
              const due = d <= 0;
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #eee", opacity: due ? 1 : 0.55 }}>
                  <button
                    onClick={() => water(p.id)}
                    aria-label={`Water ${p.name}`}
                    style={{ width: 32, height: 32, borderRadius: 16, border: `2px solid ${due ? "#2e86de" : "#ccc"}`, background: "white", cursor: "pointer", fontSize: 14 }}
                  >
                    💧
                  </button>
                  <span style={{ fontSize: 24 }}>{p.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: "#777" }}>
                      {p.room} · {p.amount}
                      {p.note ? ` · ${p.note}` : ""}
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: d < 0 ? "#c0392b" : "#888", whiteSpace: "nowrap" }}>{dueLabel(d)}</span>
                </div>
              );
            })}
          </section>
        ),
      )}
    </div>
  );
}

// ───────────────────────── Variant B: Room map with thirst gauges ─────────────────────────
// Spatial: rooms as columns, each plant a tile whose fill shows how thirsty it is. Tap tile to water.
function VariantB({ plants, water }: Actions) {
  const rooms = [...new Set(plants.map((p) => p.room))];
  return (
    <div style={{ minHeight: "100vh", background: "#0f1f17", color: "#e8f5e9", padding: "24px 24px 120px", fontFamily: "system-ui" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <h1 style={{ margin: 0, fontWeight: 300, fontSize: 32 }}>Your home</h1>
        <span style={{ opacity: 0.7, fontSize: 14 }}>Tap a plant to water it · taller blue = thirstier</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${rooms.length}, minmax(160px, 1fr))`, gap: 16, marginTop: 24 }}>
        {rooms.map((room) => (
          <div key={room} style={{ background: "#173326", borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: 1, opacity: 0.6, marginBottom: 12 }}>{room}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {plants
                .filter((p) => p.room === room)
                .map((p) => {
                  const t = thirst(p);
                  const d = dueIn(p);
                  return (
                    <button
                      key={p.id}
                      onClick={() => water(p.id)}
                      style={{
                        position: "relative", overflow: "hidden", height: 110, borderRadius: 12, cursor: "pointer",
                        border: d < 0 ? "2px solid #ff7675" : "2px solid transparent", background: "#20442f", color: "inherit", textAlign: "left", padding: 12,
                      }}
                    >
                      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${t * 100}%`, background: "linear-gradient(#4aa3ff55, #4aa3ffaa)", transition: "height .4s" }} />
                      <div style={{ position: "relative" }}>
                        <div style={{ fontSize: 28 }}>{p.emoji}</div>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: 12, opacity: 0.8 }}>{dueLabel(d)}</div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────── Variant C: Guided watering run ─────────────────────────
// One plant at a time, full-screen, with care instructions. Primary affordance: Done / Skip / Snooze.
function VariantC({ plants, water, snooze }: Actions) {
  const queue = plants.filter((p) => dueIn(p) <= 0).sort((a, b) => dueIn(a) - dueIn(b));
  const [total] = useState(queue.length || 1);
  const [skipped, setSkipped] = useState<string[]>([]);
  const remaining = queue.filter((p) => !skipped.includes(p.id));
  const current = remaining[0];
  const done = total - remaining.length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 24px 120px", fontFamily: "Georgia, serif", background: "#f6f1e7" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ height: 6, background: "#e2d9c6", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: `${(done / total) * 100}%`, height: "100%", background: "#3d7a4f", transition: "width .3s" }} />
        </div>
        <div style={{ fontSize: 13, color: "#8a7f6a", marginTop: 6, fontFamily: "system-ui" }}>
          {current ? `Plant ${done + 1} of ${total}` : "Run complete"}
        </div>
      </div>

      {current ? (
        <div style={{ textAlign: "center", maxWidth: 420, marginTop: 32 }}>
          <div style={{ fontSize: 120, lineHeight: 1 }}>{current.emoji}</div>
          <h1 style={{ fontSize: 40, margin: "16px 0 4px" }}>{current.name}</h1>
          <div style={{ color: "#8a7f6a" }}>{current.room} · {dueLabel(dueIn(current))}</div>
          <div style={{ margin: "24px 0", padding: 16, background: "white", borderRadius: 12, fontFamily: "system-ui" }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: "#2e86de" }}>{current.amount}</div>
            {current.note && <div style={{ color: "#555", marginTop: 4 }}>{current.note}</div>}
          </div>
          <button
            onClick={() => water(current.id)}
            style={{ width: "100%", padding: 18, fontSize: 20, borderRadius: 14, border: "none", background: "#3d7a4f", color: "white", cursor: "pointer" }}
          >
            💧 Watered
          </button>
          <div style={{ display: "flex", gap: 12, marginTop: 12, fontFamily: "system-ui" }}>
            <button onClick={() => setSkipped([...skipped, current.id])} style={ghost}>Skip</button>
            <button onClick={() => snooze(current.id)} style={ghost}>Soil still wet · +1 day</button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", marginTop: 48 }}>
          <div style={{ fontSize: 80 }}>🌞</div>
          <h1>Everyone's had a drink.</h1>
          {skipped.length > 0 && (
            <button onClick={() => setSkipped([])} style={{ ...ghost, flex: "none", padding: "10px 20px" }}>
              Revisit {skipped.length} skipped
            </button>
          )}
        </div>
      )}
    </div>
  );
}
const ghost: CSSProperties = { flex: 1, padding: 12, borderRadius: 12, border: "1px solid #cbbfa6", background: "transparent", cursor: "pointer", color: "#5b5140" };

// ───────────────────────── Switcher + page ─────────────────────────
const VARIANTS = [
  { key: "A", name: "Today checklist", C: VariantA },
  { key: "B", name: "Room map", C: VariantB },
  { key: "C", name: "Guided run", C: VariantC },
];

function readVariant() {
  const v = new URLSearchParams(location.search).get("variant") ?? "A";
  return VARIANTS.some((x) => x.key === v) ? v : "A";
}

export function App() {
  const [plants, setPlants] = useState(SEED);
  const [variant, setVariant] = useState(readVariant);
  const [showState, setShowState] = useState(false);

  const go = (step: number) => {
    const i = VARIANTS.findIndex((x) => x.key === variant);
    const next = VARIANTS[(i + step + VARIANTS.length) % VARIANTS.length].key;
    const url = new URL(location.href);
    url.searchParams.set("variant", next);
    history.replaceState(null, "", url);
    setVariant(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const actions: Actions = {
    plants,
    water: (id) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWateredDaysAgo: 0 } : p))),
    snooze: (id) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, everyDays: p.lastWateredDaysAgo + 1 } : p))),
  };
  const current = VARIANTS.find((x) => x.key === variant)!;

  return (
    <>
      <current.C key={variant} {...actions} />

      {showState && (
        <pre style={{ position: "fixed", right: 16, bottom: 80, maxHeight: "50vh", overflow: "auto", background: "#111", color: "#9f9", fontSize: 11, padding: 12, borderRadius: 8, zIndex: 10 }}>
          {JSON.stringify(plants.map((p) => ({ name: p.name, lastWateredDaysAgo: p.lastWateredDaysAgo, everyDays: p.everyDays, dueIn: dueIn(p) })), null, 1)}
        </pre>
      )}

      {/* Prototype switcher: deliberately not part of the design */}
      <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8, background: "#111", color: "white", padding: "8px 12px", borderRadius: 999, boxShadow: "0 4px 16px #0006", fontFamily: "system-ui", fontSize: 14, zIndex: 20 }}>
        <button onClick={() => go(-1)} style={pill}>←</button>
        <span style={{ minWidth: 170, textAlign: "center" }}>{current.key} ({current.name})</span>
        <button onClick={() => go(1)} style={pill}>→</button>
        <span style={{ width: 1, height: 18, background: "#444" }} />
        <button onClick={() => setPlants(SEED)} style={pill}>Reset</button>
        <button onClick={() => setShowState((s) => !s)} style={pill}>{showState ? "Hide" : "State"}</button>
      </div>
    </>
  );
}
const pill: CSSProperties = { background: "#333", color: "white", border: "none", borderRadius: 999, padding: "4px 10px", cursor: "pointer" };
