// PROTOTYPE — throwaway. Question: "What should the watering screen look like?"
// Owner's context so far: used on a PHONE, standing NEXT TO THE PLANTS, the main job is SEEING
// WHAT'S DUE TODAY, and the screen should SHOW A CALENDAR. So all three variants are calendars that
// open on today, phone-width, with big tap targets. They differ in calendar shape:
//   A = week strip + day list, B = month grid + day sheet, C = scrolling agenda.
// Switch via ?variant=A|B|C, the bar at the top, or ← / →. In-memory state only; "Water" is a stub.
// Assumption: no real app exists yet, so the plants below are fake sample data.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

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

// ── date helpers (day offsets from today; 0 = today) ──
const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);
const dateAt = (offset: number) => new Date(TODAY.getTime() + offset * 86400000);
const weekday = (offset: number) => dateAt(offset).toLocaleDateString(undefined, { weekday: "short" });
const dayNum = (offset: number) => dateAt(offset).getDate();
const longDate = (offset: number) =>
  offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : dateAt(offset).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

const dueIn = (p: Plant) => p.everyDays - p.lastWateredDaysAgo; // <0 overdue, 0 today
// Plants due on a given day. Overdue plants show up on today (offset 0), then repeat on their schedule.
const dueOn = (plants: Plant[], offset: number) =>
  plants.filter((p) => {
    const first = Math.max(dueIn(p), 0);
    return offset >= first && (offset - first) % p.everyDays === 0;
  });
const lateLabel = (p: Plant) => (dueIn(p) < 0 ? `${-dueIn(p)}d late` : "");

type Props = { plants: Plant[]; water: (id: string) => void; snooze: (id: string) => void };

function Phone({ children, bg = "white" }: { children: ReactNode; bg?: string }) {
  return (
    <div style={{ width: "100%", maxWidth: 390, height: "100vh", margin: "0 auto", background: bg, display: "flex", flexDirection: "column", fontFamily: "system-ui", boxShadow: "0 0 0 1px #ddd", overflow: "hidden" }}>
      {children}
    </div>
  );
}

// One plant row with a thumb-sized 💧 when it's actionable (today only).
function PlantRow({ p, actionable, water, snooze }: { p: Plant; actionable: boolean; water: Props["water"]; snooze: Props["snooze"] }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 68, borderBottom: "1px solid #eee" }}>
      <span style={{ fontSize: 32 }}>{p.emoji}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 17 }}>{p.name}</div>
        <div style={{ fontSize: 13, color: "#888" }}>
          {p.room} · {p.amountMl} ml {actionable && lateLabel(p) && <b style={{ color: "#c0392b" }}>· {lateLabel(p)}</b>}
        </div>
        {actionable && (
          <button onClick={() => snooze(p.id)} style={{ padding: "4px 0", border: "none", background: "none", color: "#888", fontSize: 13 }}>
            Still wet, snooze 1d
          </button>
        )}
      </div>
      {actionable && (
        <button onClick={() => water(p.id)} style={{ width: 60, height: 60, borderRadius: 16, border: "none", background: "#2e86de", color: "white", fontSize: 26 }}>
          💧
        </button>
      )}
    </div>
  );
}

function DayList({ plants, offset, water, snooze }: Props & { offset: number }) {
  const list = dueOn(plants, offset);
  if (list.length === 0) return <p style={{ color: "#888", textAlign: "center", marginTop: 32 }}>{offset === 0 ? "Nothing left today 🎉" : "Nothing due"}</p>;
  return <>{list.map((p) => <PlantRow key={p.id} p={p} actionable={offset === 0} water={water} snooze={snooze} />)}</>;
}

// ───────────────────────── Variant A: Week strip + day list ─────────────────────────
// Top: 7 day pills with a count badge. Below: the selected day's plants (today by default).
function VariantA(props: Props) {
  const [sel, setSel] = useState(0);
  return (
    <Phone>
      <div style={{ padding: "56px 16px 8px", borderBottom: "1px solid #eee" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 7 }, (_, i) => {
            const n = dueOn(props.plants, i).length;
            const on = i === sel;
            return (
              <button key={i} onClick={() => setSel(i)} style={{ width: 46, padding: "8px 0", borderRadius: 14, border: "none", background: on ? "#2e86de" : "transparent", color: on ? "white" : "#333", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <span style={{ fontSize: 11, opacity: 0.8 }}>{i === 0 ? "Today" : weekday(i)}</span>
                <span style={{ fontSize: 20, fontWeight: 700 }}>{dayNum(i)}</span>
                <span style={{ fontSize: 11, minHeight: 14 }}>{n > 0 ? "💧".repeat(Math.min(n, 3)) : ""}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 16px 24px" }}>
        <h2 style={{ margin: "8px 0" }}>{longDate(sel)}</h2>
        <DayList {...props} offset={sel} />
      </div>
    </Phone>
  );
}

// ───────────────────────── Variant B: Month grid + bottom sheet ─────────────────────────
// A month-ish grid (5 weeks from this week) with dots per due plant; the selected day's list sits in a sheet below.
function VariantB(props: Props) {
  const [sel, setSel] = useState(0);
  const startOffset = -((TODAY.getDay() + 6) % 7); // back to Monday
  const cells = Array.from({ length: 35 }, (_, i) => startOffset + i);
  return (
    <Phone bg="#f6f7f9">
      <div style={{ padding: "56px 12px 8px" }}>
        <h2 style={{ margin: "0 4px 8px" }}>{TODAY.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, textAlign: "center" }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <div key={i} style={{ fontSize: 11, color: "#999" }}>{d}</div>
          ))}
          {cells.map((o) => {
            const past = o < 0;
            const n = past ? 0 : dueOn(props.plants, o).length;
            const on = o === sel;
            return (
              <button key={o} disabled={past} onClick={() => setSel(o)} style={{ height: 46, borderRadius: 10, border: o === 0 ? "2px solid #2e86de" : "none", background: on ? "#2e86de" : "white", color: on ? "white" : past ? "#ccc" : "#333", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: o === 0 ? 700 : 400 }}>{dayNum(o)}</span>
                <span style={{ display: "flex", gap: 2 }}>
                  {Array.from({ length: Math.min(n, 4) }, (_, k) => (
                    <span key={k} style={{ width: 5, height: 5, borderRadius: "50%", background: on ? "white" : "#2e86de" }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", background: "white", borderRadius: "20px 20px 0 0", boxShadow: "0 -4px 16px rgba(0,0,0,.06)", padding: "12px 16px 24px" }}>
        <div style={{ width: 40, height: 4, background: "#ddd", borderRadius: 2, margin: "0 auto 8px" }} />
        <h3 style={{ margin: "4px 0" }}>{longDate(sel)} · {dueOn(props.plants, sel).length} plants</h3>
        <DayList {...props} offset={sel} />
      </div>
    </Phone>
  );
}

// ───────────────────────── Variant C: Agenda ─────────────────────────
// One continuous scroll: a big "Today" block you act on, then the next 14 days as compact headed sections.
function VariantC(props: Props) {
  const today = dueOn(props.plants, 0);
  return (
    <Phone bg="#faf8f3">
      <div style={{ flex: 1, overflowY: "auto", padding: "56px 16px 24px" }}>
        <div style={{ background: "white", borderRadius: 20, padding: "16px 16px 4px", boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
          <div style={{ fontSize: 13, color: "#888" }}>{dateAt(0).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
          <h1 style={{ margin: "2px 0 8px" }}>{today.length === 0 ? "All watered 🎉" : `${today.length} to water today`}</h1>
          <DayList {...props} offset={0} />
        </div>
        {Array.from({ length: 14 }, (_, i) => i + 1).map((o) => {
          const list = dueOn(props.plants, o);
          return (
            <div key={o} style={{ display: "flex", gap: 12, padding: "12px 4px", borderBottom: "1px solid #ece8de", opacity: list.length ? 1 : 0.4 }}>
              <div style={{ width: 44, textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "#999" }}>{weekday(o)}</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{dayNum(o)}</div>
              </div>
              <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                {list.length === 0 ? <span style={{ color: "#aaa", fontSize: 13 }}>—</span> : list.map((p) => (
                  <span key={p.id} style={{ background: "#e4eef7", borderRadius: 999, padding: "4px 10px", fontSize: 13 }}>{p.emoji} {p.name}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Phone>
  );
}

// ───────────────────────── Switcher + state ─────────────────────────
const VARIANTS = [
  { key: "A", name: "Week strip", C: VariantA },
  { key: "B", name: "Month grid", C: VariantB },
  { key: "C", name: "Agenda", C: VariantC },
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

  return (
    <div style={{ background: "#e9e9e9", minHeight: "100vh" }}>
      <Current key={variant} plants={plants} water={water} snooze={snooze} />
      <div style={{ position: "fixed", top: 8, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 6, background: "#111", color: "white", borderRadius: 999, padding: "4px 8px", fontFamily: "system-ui", fontSize: 12, boxShadow: "0 4px 16px rgba(0,0,0,.3)", zIndex: 9999, whiteSpace: "nowrap" }}>
        <button onClick={() => go(-1)} style={pill}>←</button>
        <span>{current.key} ({current.name})</span>
        <button onClick={() => go(1)} style={pill}>→</button>
        <span style={{ opacity: 0.6 }}>today {dueOn(plants, 0).length} · {log[0] ?? "—"}</span>
        <button onClick={() => { setPlants(SEED); setLog([]); }} style={pill}>reset</button>
      </div>
    </div>
  );
}

const pill: CSSProperties = { background: "#333", color: "white", border: "none", borderRadius: 999, padding: "3px 8px", cursor: "pointer" };
