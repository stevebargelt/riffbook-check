// PROTOTYPE — throwaway. Question: "What should the watering screen look like?"
// Three structurally different variants of a plant-watering screen, switchable via ?variant=A|B|C
// (floating bar at the bottom, or ← / → keys). State is in memory only; "Water" is a stub.
// Assumption: no real app exists yet, so the plants below are fake sample data.
import { Fragment, useEffect, useState, type CSSProperties } from "react";

type Plant = {
  id: string;
  name: string;
  room: string;
  emoji: string;
  everyDays: number;
  lastWateredDaysAgo: number;
  amountMl: number;
};

const SEED: Plant[] = [
  { id: "p1", name: "Monstera", room: "Living room", emoji: "🌿", everyDays: 7, lastWateredDaysAgo: 9, amountMl: 500 },
  { id: "p2", name: "Fiddle leaf fig", room: "Living room", emoji: "🌳", everyDays: 7, lastWateredDaysAgo: 7, amountMl: 400 },
  { id: "p3", name: "Pothos", room: "Kitchen", emoji: "🍃", everyDays: 5, lastWateredDaysAgo: 5, amountMl: 250 },
  { id: "p4", name: "Snake plant", room: "Bedroom", emoji: "🪴", everyDays: 14, lastWateredDaysAgo: 10, amountMl: 200 },
  { id: "p5", name: "Basil", room: "Kitchen", emoji: "🌱", everyDays: 2, lastWateredDaysAgo: 3, amountMl: 150 },
  { id: "p6", name: "Calathea", room: "Bathroom", emoji: "🍀", everyDays: 4, lastWateredDaysAgo: 1, amountMl: 200 },
  { id: "p7", name: "Cactus", room: "Office", emoji: "🌵", everyDays: 21, lastWateredDaysAgo: 4, amountMl: 100 },
];

const dueIn = (p: Plant) => p.everyDays - p.lastWateredDaysAgo; // <0 overdue, 0 today
const dueLabel = (d: number) => (d < 0 ? `${-d}d overdue` : d === 0 ? "Due today" : `In ${d}d`);
const dueColor = (d: number) => (d < 0 ? "#c0392b" : d === 0 ? "#d68910" : "#7f8c8d");

type Props = { plants: Plant[]; water: (id: string) => void; snooze: (id: string) => void };

// ───────────────────────── Variant A: Today checklist ─────────────────────────
// Primary affordance: a to-do list. Grouped Overdue / Today / Upcoming, tap the circle to water.
function VariantA({ plants, water, snooze }: Props) {
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const groups: [string, Plant[]][] = [
    ["Overdue", sorted.filter((p) => dueIn(p) < 0)],
    ["Today", sorted.filter((p) => dueIn(p) === 0)],
    ["Upcoming", sorted.filter((p) => dueIn(p) > 0)],
  ];
  const todo = groups[0][1].length + groups[1][1].length;
  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: 20, fontFamily: "system-ui" }}>
      <h1 style={{ margin: 0 }}>Water today</h1>
      <p style={{ color: "#666", marginTop: 4 }}>{todo === 0 ? "All caught up 🎉" : `${todo} plants need water`}</p>
      {groups.map(([title, list]) =>
        list.length === 0 ? null : (
          <section key={title} style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 13, textTransform: "uppercase", color: "#888", letterSpacing: 1 }}>{title}</h3>
            {list.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee" }}>
                <button
                  onClick={() => water(p.id)}
                  title="Mark watered"
                  style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${dueColor(dueIn(p))}`, background: "white", cursor: "pointer" }}
                />
                <span style={{ fontSize: 24 }}>{p.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: "#888" }}>{p.room} · {p.amountMl} ml</div>
                </div>
                <div style={{ fontSize: 13, color: dueColor(dueIn(p)) }}>{dueLabel(dueIn(p))}</div>
                {dueIn(p) <= 0 && (
                  <button onClick={() => snooze(p.id)} style={{ fontSize: 12, border: "none", background: "none", color: "#888", cursor: "pointer" }}>
                    Snooze
                  </button>
                )}
              </div>
            ))}
          </section>
        ),
      )}
    </div>
  );
}

// ───────────────────────── Variant B: One plant at a time ─────────────────────────
// Primary affordance: a giant "Water" button. Walk the house plant by plant, like a guided round.
function VariantB({ plants, water, snooze }: Props) {
  const queue = [...plants].filter((p) => dueIn(p) <= 0).sort((a, b) => dueIn(a) - dueIn(b));
  const p = queue[0];
  const next = [...plants].filter((x) => dueIn(x) > 0).sort((a, b) => dueIn(a) - dueIn(b))[0];
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(#e8f6ff, #cfe9f7)", fontFamily: "system-ui", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, boxSizing: "border-box", textAlign: "center" }}>
      {p ? (
        <>
          <div style={{ fontSize: 13, color: "#567" }}>{queue.length} left on this round</div>
          <div style={{ fontSize: 120, margin: "16px 0" }}>{p.emoji}</div>
          <h1 style={{ margin: 0 }}>{p.name}</h1>
          <div style={{ color: "#567" }}>{p.room}</div>
          <div style={{ marginTop: 12, fontSize: 15, color: dueColor(dueIn(p)), fontWeight: 600 }}>{dueLabel(dueIn(p))}</div>
          <button
            onClick={() => water(p.id)}
            style={{ marginTop: 32, width: 180, height: 180, borderRadius: "50%", border: "none", background: "#2e86de", color: "white", fontSize: 22, fontWeight: 700, boxShadow: "0 10px 30px rgba(46,134,222,.4)", cursor: "pointer" }}
          >
            💧<br />Water<br />
            <span style={{ fontSize: 14, fontWeight: 400 }}>{p.amountMl} ml</span>
          </button>
          <button onClick={() => snooze(p.id)} style={{ marginTop: 20, background: "none", border: "none", color: "#567", cursor: "pointer", textDecoration: "underline" }}>
            Skip — soil still wet
          </button>
        </>
      ) : (
        <>
          <div style={{ fontSize: 96 }}>✅</div>
          <h1>Round done</h1>
          {next && <p style={{ color: "#567" }}>Next up: {next.emoji} {next.name}, {dueLabel(dueIn(next)).toLowerCase()}</p>}
        </>
      )}
    </div>
  );
}

// ───────────────────────── Variant C: Room map + week strip ─────────────────────────
// Primary affordance: spatial. Plants live in rooms; a 7-day strip shows when each is due.
function VariantC({ plants, water }: Props) {
  const rooms = Array.from(new Set(plants.map((p) => p.room)));
  const days = ["Today", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <div style={{ padding: 24, fontFamily: "system-ui", background: "#faf8f3", minHeight: "100vh", boxSizing: "border-box" }}>
      <h1 style={{ marginTop: 0 }}>Watering plan</h1>
      <table style={{ borderCollapse: "collapse", width: "100%", maxWidth: 900, background: "white" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 8 }}>Room / plant</th>
            {days.map((d) => (
              <th key={d} style={{ padding: 8, fontSize: 13, color: "#888" }}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <Fragment key={room}>
              <tr>
                <td colSpan={8} style={{ padding: "12px 8px 4px", fontWeight: 700, background: "#f1ede3" }}>{room}</td>
              </tr>
              {plants.filter((p) => p.room === room).map((p) => {
                const d = Math.max(dueIn(p), 0);
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: 8 }}>{p.emoji} {p.name}</td>
                    {days.map((_, i) => (
                      <td key={i} style={{ textAlign: "center", padding: 4 }}>
                        {i === d ? (
                          i === 0 ? (
                            <button
                              onClick={() => water(p.id)}
                              style={{ border: "none", borderRadius: 6, padding: "4px 8px", background: dueIn(p) < 0 ? "#c0392b" : "#2e86de", color: "white", cursor: "pointer" }}
                            >
                              💧 {dueIn(p) < 0 ? `${-dueIn(p)}d late` : "now"}
                            </button>
                          ) : (
                            <span title={`${p.amountMl} ml`}>💧</span>
                          )
                        ) : null}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ───────────────────────── Switcher + state ─────────────────────────
const VARIANTS = [
  { key: "A", name: "Today checklist", C: VariantA },
  { key: "B", name: "One at a time", C: VariantB },
  { key: "C", name: "Room plan / week", C: VariantC },
];

function readVariant() {
  const v = new URLSearchParams(location.search).get("variant") ?? "A";
  return VARIANTS.some((x) => x.key === v) ? v : "A";
}

export function App() {
  const [plants, setPlants] = useState(SEED);
  const [variant, setVariant] = useState(readVariant);
  const [log, setLog] = useState<string[]>([]);

  const go = (step: number) => {
    const i = VARIANTS.findIndex((x) => x.key === variant);
    const next = VARIANTS[(i + step + VARIANTS.length) % VARIANTS.length].key;
    history.replaceState(null, "", `?variant=${next}`);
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

  const name = (id: string) => plants.find((p) => p.id === id)?.name;
  const water = (id: string) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWateredDaysAgo: 0 } : p)));
    setLog((l) => [`watered ${name(id)}`, ...l].slice(0, 4));
  };
  const snooze = (id: string) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWateredDaysAgo: p.everyDays - 1 } : p)));
    setLog((l) => [`snoozed ${name(id)} 1d`, ...l].slice(0, 4));
  };

  const current = VARIANTS.find((x) => x.key === variant)!;
  const Current = current.C;
  const due = plants.filter((p) => dueIn(p) <= 0).length;

  return (
    <>
      <Current plants={plants} water={water} snooze={snooze} />
      <div style={{ height: 80 }} />
      <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8, background: "#111", color: "white", borderRadius: 999, padding: "6px 10px", fontFamily: "system-ui", fontSize: 13, boxShadow: "0 4px 16px rgba(0,0,0,.3)", zIndex: 9999 }}>
        <button onClick={() => go(-1)} style={pill}>←</button>
        <span style={{ minWidth: 150, textAlign: "center" }}>{current.key} ({current.name})</span>
        <button onClick={() => go(1)} style={pill}>→</button>
        <span style={{ opacity: 0.6, marginLeft: 6 }}>due: {due} · {log[0] ?? "no actions yet"}</span>
        <button onClick={() => { setPlants(SEED); setLog([]); }} style={pill}>reset</button>
      </div>
    </>
  );
}

const pill: CSSProperties = { background: "#333", color: "white", border: "none", borderRadius: 999, padding: "4px 10px", cursor: "pointer" };
