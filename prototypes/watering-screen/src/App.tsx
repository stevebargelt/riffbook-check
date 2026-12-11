// PROTOTYPE — throwaway. Question: "What should the watering screen look like?"
// Three radically different variants of the same screen, switchable via ?v=list|cards|timeline
// and the floating bar at the bottom. State is in memory only.
// Model: next watering = last actually watered + interval (+ any snooze days).
// One morning notification at 8:00 lists everything due that day. Snooze pushes a plant a day.
import { useEffect, useState } from "react";
import { PlantArt, type Kind } from "./PlantArt";

type Plant = { id: number; name: string; kind: Kind | "other"; spot: string; everyDays: number; lastWatered: number; snooze: number };
// lastWatered is "days ago" relative to the simulated today; snooze is extra days added.

const START: Plant[] = [
  { id: 1, name: "Monstera", kind: "monstera", spot: "Living room", everyDays: 7, lastWatered: 8, snooze: 0 },
  { id: 2, name: "Pothos", kind: "pothos", spot: "Kitchen", everyDays: 7, lastWatered: 7, snooze: 0 },
  { id: 3, name: "Fiddle-leaf fig", kind: "fiddle", spot: "Living room", everyDays: 10, lastWatered: 10, snooze: 0 },
  { id: 4, name: "Snake plant", kind: "snake", spot: "Bedroom", everyDays: 21, lastWatered: 5, snooze: 0 },
  { id: 5, name: "ZZ plant", kind: "zz", spot: "Office", everyDays: 14, lastWatered: 13, snooze: 0 },
  { id: 6, name: "Peace lily", kind: "lily", spot: "Bathroom", everyDays: 5, lastWatered: 7, snooze: 0 },
  { id: 7, name: "Calathea", kind: "calathea", spot: "Bedroom", everyDays: 6, lastWatered: 2, snooze: 0 },
  { id: 8, name: "Spider plant", kind: "spider", spot: "Kitchen", everyDays: 7, lastWatered: 6, snooze: 0 },
  { id: 9, name: "Aloe", kind: "aloe", spot: "Windowsill", everyDays: 21, lastWatered: 9, snooze: 0 },
  { id: 10, name: "String of pearls", kind: "pearls", spot: "Office", everyDays: 12, lastWatered: 12, snooze: 0 },
  { id: 11, name: "Rubber plant", kind: "rubber", spot: "Hallway", everyDays: 10, lastWatered: 3, snooze: 0 },
  { id: 12, name: "Fern", kind: "fern", spot: "Bathroom", everyDays: 4, lastWatered: 4, snooze: 0 },
];

const dueIn = (p: Plant) => p.everyDays - p.lastWatered + p.snooze; // <0 overdue, 0 today, >0 upcoming
const dueLabel = (d: number) =>
  d < 0 ? `${-d} day${d === -1 ? "" : "s"} overdue` : d === 0 ? "Due today" : d === 1 ? "Tomorrow" : `In ${d} days`;
const agoLabel = (n: number) => (n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`);

function Art({ p, size }: { p: Plant; size?: number }) {
  if (p.kind === "other") {
    // A new, user-added type: monogram tile until it gets its own illustration.
    const s = size ?? 44;
    return (
      <div style={{ width: s, height: s, borderRadius: s * 0.28, background: "#e8efe4", display: "grid", placeItems: "center", fontWeight: 700, color: "#2f8f4e", fontSize: s * 0.4, flexShrink: 0 }}>
        {p.name.slice(0, 1).toUpperCase()}
      </div>
    );
  }
  return <PlantArt kind={p.kind} size={size} />;
}

const VARIANTS = { list: "A · Today checklist", cards: "B · Thirst cards", timeline: "C · Week timeline" } as const;
type V = keyof typeof VARIANTS;

export function App() {
  const [plants, setPlants] = useState(START);
  const [lastAction, setLastAction] = useState("—");
  const [adding, setAdding] = useState(false);
  const [v, setV] = useState<V>(() => {
    const q = new URLSearchParams(location.search).get("v");
    return q && q in VARIANTS ? (q as V) : "list";
  });
  useEffect(() => {
    const u = new URL(location.href);
    u.searchParams.set("v", v);
    history.replaceState(null, "", u);
  }, [v]);

  const nameOf = (id: number) => plants.find((p) => p.id === id)?.name;
  const water = (id: number) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: 0, snooze: 0 } : p)));
    setLastAction(`Watered ${nameOf(id)}`);
  };
  const snooze = (id: number) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, snooze: p.snooze + 1 - Math.min(0, dueIn(p)) } : p)));
    setLastAction(`Snoozed ${nameOf(id)} to tomorrow`);
  };
  const undo = (id: number) => {
    const orig = START.find((p) => p.id === id);
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: orig?.lastWatered ?? p.everyDays, snooze: 0 } : p)));
    setLastAction(`Undid ${nameOf(id)}`);
  };
  const waterAllDue = () => {
    const n = plants.filter((p) => dueIn(p) <= 0).length;
    setPlants((ps) => ps.map((p) => (dueIn(p) <= 0 ? { ...p, lastWatered: 0, snooze: 0 } : p)));
    setLastAction(`Watered all due (${n})`);
  };
  const addPlant = (name: string, kind: Plant["kind"], everyDays: number) => {
    setPlants((ps) => [...ps, { id: Date.now(), name, kind, spot: "New", everyDays, lastWatered: everyDays, snooze: 0 }]);
    setLastAction(`Added ${name} (${kind === "other" ? "new type" : kind}, every ${everyDays}d)`);
    setAdding(false);
  };

  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const due = sorted.filter((p) => dueIn(p) <= 0);
  const props = { plants: sorted, due, water, undo, snooze, waterAllDue };

  return (
    <div style={S.page}>
      <div style={S.layout}>
        <div style={S.phone}>
          <div style={S.statusBar}>
            <span>8:02</span>
            <span>Fri, Dec 11</span>
          </div>
          <div style={S.screen}>
            <button style={S.add} onClick={() => setAdding(true)} aria-label="add plant">＋</button>
            {v === "list" && <ListVariant {...props} />}
            {v === "cards" && <CardsVariant {...props} />}
            {v === "timeline" && <TimelineVariant {...props} />}
          </div>
          {adding && <AddSheet onAdd={addPlant} onClose={() => setAdding(false)} />}
        </div>

        <aside style={S.state}>
          <div style={S.note}>
            🔔 Notification at <b>8:00 AM</b>: “{due.length ? `Water ${due.length} plants today: ${due.map((p) => p.name).join(", ")}` : "Nothing to water today"}”
          </div>
          <div style={{ fontWeight: 600, margin: "10px 0 4px" }}>State · last action: {lastAction}</div>
          <table style={S.table}>
            <thead>
              <tr><th style={S.th}>Plant</th><th style={S.th}>Every</th><th style={S.th}>Last watered</th><th style={S.th}>Snooze</th><th style={S.th}>Next</th></tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id} style={{ color: dueIn(p) <= 0 ? "#b45309" : "#333" }}>
                  <td style={S.td}>{p.name}</td><td style={S.td}>{p.everyDays}d</td>
                  <td style={S.td}>{agoLabel(p.lastWatered)}</td><td style={S.td}>{p.snooze ? `+${p.snooze}d` : "—"}</td>
                  <td style={S.td}>{dueLabel(dueIn(p))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button style={S.reset} onClick={() => { setPlants(START); setLastAction("Reset"); }}>Reset</button>
        </aside>
      </div>

      <div style={S.bar}>
        <span style={{ opacity: 0.6, fontSize: 12, marginRight: 6 }}>PROTOTYPE</span>
        {(Object.keys(VARIANTS) as V[]).map((k) => (
          <button key={k} onClick={() => setV(k)} style={{ ...S.barBtn, ...(v === k ? S.barOn : {}) }}>
            {VARIANTS[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

const KINDS: [Kind, string][] = [
  ["monstera", "Monstera"], ["pothos", "Pothos"], ["fiddle", "Fiddle-leaf fig"], ["snake", "Snake plant"],
  ["zz", "ZZ plant"], ["lily", "Peace lily"], ["calathea", "Calathea"], ["spider", "Spider plant"],
  ["aloe", "Aloe"], ["pearls", "String of pearls"], ["rubber", "Rubber plant"], ["fern", "Fern"],
];

function AddSheet({ onAdd, onClose }: { onAdd: (n: string, k: Plant["kind"], d: number) => void; onClose: () => void }) {
  const [kind, setKind] = useState<Plant["kind"]>("monstera");
  const [name, setName] = useState("Monstera");
  const [newType, setNewType] = useState("");
  const [every, setEvery] = useState(7);
  return (
    <div style={S.sheetBg} onClick={onClose}>
      <div style={S.sheet} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <b style={{ fontSize: 18 }}>Add a plant</b>
          <button style={S.linkBtn} onClick={onClose}>Cancel</button>
        </div>
        <div style={{ ...S.meta, margin: "10px 0 6px" }}>TYPE</div>
        <div style={S.kindGrid}>
          {KINDS.map(([k, label]) => (
            <button key={k} style={{ ...S.kindBtn, ...(kind === k ? S.kindOn : {}) }} onClick={() => { setKind(k); setName(label); }}>
              <PlantArt kind={k} size={40} />
              <span style={{ fontSize: 10 }}>{label}</span>
            </button>
          ))}
          <button style={{ ...S.kindBtn, ...(kind === "other" ? S.kindOn : {}) }} onClick={() => { setKind("other"); setName(newType); }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: "#e8efe4", display: "grid", placeItems: "center", fontSize: 22, color: "#2f8f4e" }}>＋</div>
            <span style={{ fontSize: 10 }}>New type</span>
          </button>
        </div>
        {kind === "other" && (
          <input style={S.input} placeholder="Type name, e.g. Bird of paradise" value={newType} onChange={(e) => { setNewType(e.target.value); setName(e.target.value); }} />
        )}
        <input style={S.input} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "8px 0 12px" }}>
          <span>Water every</span>
          <button style={S.step} onClick={() => setEvery(Math.max(1, every - 1))}>−</button>
          <b>{every}</b>
          <button style={S.step} onClick={() => setEvery(every + 1)}>＋</button>
          <span>days</span>
        </div>
        <button style={S.primary} disabled={!name.trim()} onClick={() => onAdd(name.trim(), kind, every)}>Add plant</button>
      </div>
    </div>
  );
}

type VP = { plants: Plant[]; due: Plant[]; water: (id: number) => void; undo: (id: number) => void; snooze: (id: number) => void; waterAllDue: () => void };

// A — plain checklist: today's due plants on top with big checkboxes, the rest below.
function ListVariant({ plants, due, water, undo, snooze, waterAllDue }: VP) {
  const later = plants.filter((p) => dueIn(p) > 0);
  const doneToday = later.filter((p) => p.lastWatered === 0);
  const upcoming = later.filter((p) => p.lastWatered !== 0);
  return (
    <div>
      <h1 style={S.h1}>Water today</h1>
      <p style={S.sub}>{due.length ? `${due.length} left · ${doneToday.length} done` : `All done 🎉 · ${doneToday.length} watered today`}</p>
      {due.length > 1 && <button style={{ ...S.primary, width: "90%", display: "block", margin: "0 auto 12px" }} onClick={waterAllDue}>Water all {due.length}</button>}
      <div style={S.group}>
        {due.map((p) => (
          <Row key={p.id} p={p} right={
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button style={S.snooze} onClick={() => snooze(p.id)}>Snooze</button>
              <button style={S.check} onClick={() => water(p.id)} aria-label="watered" />
            </div>
          } />
        ))}
        {doneToday.map((p) => (
          <Row key={p.id} p={p} faded right={<button style={{ ...S.check, ...S.checkOn }} onClick={() => undo(p.id)}>✓</button>} />
        ))}
      </div>
      <h2 style={S.h2}>Coming up</h2>
      <div style={S.group}>
        {upcoming.map((p) => <Row key={p.id} p={p} right={<span style={S.meta}>{dueLabel(dueIn(p))}</span>} />)}
      </div>
    </div>
  );
}
function Row({ p, right, faded }: { p: Plant; right: React.ReactNode; faded?: boolean }) {
  const d = dueIn(p);
  return (
    <div style={{ ...S.row, opacity: faded ? 0.5 : 1 }}>
      <Art p={p} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, textDecoration: faded ? "line-through" : "none" }}>{p.name}</div>
        <div style={{ ...S.meta, color: d < 0 && !faded ? "#c2410c" : "#888" }}>
          {faded ? "Watered just now" : d <= 0 ? `${dueLabel(d)} · ${p.spot}` : `${p.snooze ? "Snoozed · " : ""}${p.spot} · watered ${agoLabel(p.lastWatered)}`}
        </div>
      </div>
      {right}
    </div>
  );
}

// B — grid of cards with a "thirst" gauge draining from full to empty; tap a card to water it.
function CardsVariant({ plants, water, undo, snooze }: VP) {
  return (
    <div>
      <h1 style={S.h1}>My plants</h1>
      <p style={S.sub}>Tap a thirsty plant to water it</p>
      <div style={S.grid}>
        {plants.map((p) => {
          const left = Math.max(0, 1 - p.lastWatered / p.everyDays);
          const d = dueIn(p);
          const color = d < 0 ? "#ea580c" : d === 0 ? "#f59e0b" : left < 0.35 ? "#60a5fa" : "#22c55e";
          const justDone = p.lastWatered === 0;
          return (
            <div key={p.id} role="button" style={{ ...S.card, borderColor: d <= 0 ? color : "#eee" }} onClick={() => (justDone ? undo(p.id) : water(p.id))}>
              <div style={{ position: "relative" }}>
                <Art p={p} size={64} />
                {justDone && <span style={S.drop}>💧</span>}
              </div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
              <div style={S.gauge}><div style={{ ...S.fill, width: `${left * 100}%`, background: color }} /></div>
              <div style={{ fontSize: 11, color: d <= 0 ? color : "#888", fontWeight: d <= 0 ? 700 : 400 }}>
                {justDone ? "Watered ✓" : p.snooze && d > 0 ? `Snoozed · ${dueLabel(d)}` : dueLabel(d)}
              </div>
              {d <= 0 && (
                <button style={S.snoozeSm} onClick={(e) => { e.stopPropagation(); snooze(p.id); }}>💤 Snooze</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// C — the week as a timeline: overdue/today at the top, then each upcoming day with its plants.
function TimelineVariant({ plants, due, water, snooze, waterAllDue }: VP) {
  const days = Array.from({ length: 8 }, (_, i) => i + 1);
  const dayName = (i: number) => (i === 1 ? "Tomorrow" : new Date(2026, 11, 11 + i).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }));
  return (
    <div>
      <h1 style={S.h1}>This week</h1>
      <div style={S.todayBox}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b>Today · {due.length} to water</b>
          {due.length > 0 && <button style={S.small} onClick={waterAllDue}>Done all</button>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
          {due.length === 0 && <span style={S.meta}>Nothing left today 🎉</span>}
          {due.map((p) => (
            <div key={p.id} style={{ ...S.chip, ...(dueIn(p) < 0 ? S.chipLate : {}) }}>
              <Art p={p} size={30} />
              <span style={{ flex: 1 }}>{p.name}{dueIn(p) < 0 ? ` · ${-dueIn(p)}d late` : ""}</span>
              <button style={S.snooze} onClick={() => snooze(p.id)}>Snooze</button>
              <button style={S.small} onClick={() => water(p.id)}>Watered</button>
            </div>
          ))}
        </div>
      </div>
      {days.map((i) => {
        const ps = plants.filter((p) => dueIn(p) === i);
        if (!ps.length) return null;
        return (
          <div key={i} style={S.tlDay}>
            <div style={S.tlDot} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{dayName(i)}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {ps.map((p) => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#555" }}>
                    <Art p={p} size={24} /> {p.name}{p.snooze ? " 💤" : ""}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ ...S.meta, marginTop: 8 }}>Later: {plants.filter((p) => dueIn(p) > 8).map((p) => p.name).join(", ") || "—"}</div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  page: { fontFamily: "-apple-system, system-ui, sans-serif", background: "#f3f4f1", minHeight: "100vh", padding: "20px 20px 80px", boxSizing: "border-box" },
  layout: { display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" },
  phone: { position: "relative", width: 375, height: 760, background: "#fafaf7", borderRadius: 44, border: "10px solid #1c1c1e", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 10px 30px rgba(0,0,0,.15)" },
  statusBar: { display: "flex", justifyContent: "space-between", padding: "10px 22px 4px", fontSize: 13, fontWeight: 600 },
  screen: { position: "relative", flex: 1, overflowY: "auto", padding: "4px 16px 20px" },
  add: { position: "absolute", right: 16, top: 10, width: 34, height: 34, borderRadius: 17, border: 0, background: "#16a34a", color: "#fff", fontSize: 20, cursor: "pointer" },
  h1: { fontSize: 30, margin: "8px 0 2px" },
  h2: { fontSize: 15, color: "#666", margin: "18px 0 6px", textTransform: "uppercase", letterSpacing: 0.5 },
  sub: { color: "#777", margin: "0 0 12px", fontSize: 14 },
  group: { background: "#fff", borderRadius: 14, overflow: "hidden" },
  row: { display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", borderBottom: "1px solid #f0f0f0" },
  meta: { fontSize: 12, color: "#888" },
  check: { width: 30, height: 30, borderRadius: 15, border: "2px solid #3b82f6", background: "#fff", cursor: "pointer", color: "#fff", fontWeight: 700, flexShrink: 0 },
  checkOn: { background: "#3b82f6" },
  snooze: { border: "1px solid #ddd", background: "#fff", borderRadius: 8, padding: "4px 8px", fontSize: 12, color: "#555", cursor: "pointer" },
  snoozeSm: { border: 0, background: "#f3f4f6", borderRadius: 8, padding: "3px 8px", fontSize: 11, color: "#555", cursor: "pointer", marginTop: 2 },
  primary: { width: "100%", padding: 12, borderRadius: 12, border: 0, background: "#16a34a", color: "#fff", fontWeight: 600, fontSize: 15, marginBottom: 12, cursor: "pointer" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  card: { background: "#fff", border: "2px solid #eee", borderRadius: 16, padding: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer" },
  drop: { position: "absolute", right: -6, top: -6, fontSize: 20 },
  gauge: { width: "100%", height: 6, background: "#eee", borderRadius: 3, overflow: "hidden", margin: "4px 0" },
  fill: { height: "100%", borderRadius: 3 },
  todayBox: { background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 14, padding: 12, margin: "8px 0 14px" },
  chip: { display: "flex", alignItems: "center", gap: 8, border: "1px solid #6ee7b7", background: "#fff", borderRadius: 12, padding: "4px 6px", fontSize: 13 },
  chipLate: { borderColor: "#fdba74", background: "#fff7ed" },
  small: { border: 0, background: "#16a34a", color: "#fff", borderRadius: 8, padding: "5px 10px", fontSize: 12, cursor: "pointer" },
  tlDay: { display: "flex", gap: 12, padding: "8px 0 8px 14px", borderLeft: "2px solid #d1d5db", marginLeft: 6, position: "relative" },
  tlDot: { position: "absolute", left: -6, top: 12, width: 10, height: 10, borderRadius: 5, background: "#9ca3af" },
  sheetBg: { position: "absolute", inset: 0, background: "rgba(0,0,0,.3)", display: "flex", alignItems: "flex-end", zIndex: 5 },
  sheet: { background: "#fff", width: "100%", borderRadius: "20px 20px 0 0", padding: 16, boxSizing: "border-box", maxHeight: "85%", overflowY: "auto" },
  linkBtn: { border: 0, background: "none", color: "#16a34a", fontSize: 15, cursor: "pointer" },
  kindGrid: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 },
  kindBtn: { border: "2px solid transparent", background: "none", borderRadius: 12, padding: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, cursor: "pointer" },
  kindOn: { borderColor: "#16a34a" },
  input: { width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 10, border: "1px solid #ddd", fontSize: 15, marginTop: 10 },
  step: { width: 28, height: 28, borderRadius: 14, border: "1px solid #ddd", background: "#fff", cursor: "pointer" },
  state: { width: 400, background: "#fff", borderRadius: 12, padding: 14, fontSize: 13, boxShadow: "0 2px 8px rgba(0,0,0,.06)" },
  note: { background: "#f1f5f9", borderRadius: 10, padding: 10 },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  th: { textAlign: "left", borderBottom: "1px solid #ddd", padding: "3px 4px", color: "#666" },
  td: { padding: "3px 4px", borderBottom: "1px solid #f3f3f3" },
  reset: { marginTop: 10, padding: "4px 10px", cursor: "pointer" },
  bar: { position: "fixed", bottom: 14, left: "50%", transform: "translateX(-50%)", background: "#1c1c1e", color: "#fff", borderRadius: 999, padding: "6px 8px 6px 14px", display: "flex", alignItems: "center", gap: 4, boxShadow: "0 6px 20px rgba(0,0,0,.25)", zIndex: 10 },
  barBtn: { border: 0, background: "transparent", color: "#ddd", padding: "6px 12px", borderRadius: 999, cursor: "pointer", fontSize: 13 },
  barOn: { background: "#fff", color: "#111", fontWeight: 600 },
};
