// PROTOTYPE — throwaway. Question: what should the plant-watering reminder phone app's main screen look like?
// Three radically different variants, switched with ?variant=list|garden|week or the floating bar.
// Single user (owner only). State is in memory; "Next day" fakes time passing so reminders come due.
import { useEffect, useState } from "react";

type Plant = { id: number; name: string; emoji: string; room: string; everyDays: number; lastWatered: number };

const START: Plant[] = [
  { id: 1, name: "Monstera", emoji: "🌿", room: "Living room", everyDays: 7, lastWatered: -7 },
  { id: 2, name: "Snake plant", emoji: "🪴", room: "Bedroom", everyDays: 14, lastWatered: -3 },
  { id: 3, name: "Basil", emoji: "🌱", room: "Kitchen", everyDays: 2, lastWatered: -3 },
  { id: 4, name: "Fiddle leaf fig", emoji: "🌳", room: "Office", everyDays: 7, lastWatered: -5 },
  { id: 5, name: "Pothos", emoji: "🍃", room: "Bathroom", everyDays: 5, lastWatered: -1 },
];

const VARIANTS = [
  { key: "list", label: "A Today" },
  { key: "garden", label: "B Garden" },
  { key: "week", label: "C Week" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dueIn(p: Plant, today: number) {
  return p.lastWatered + p.everyDays - today; // <0 overdue, 0 today
}
function dueText(d: number) {
  if (d < 0) return `${-d} day${d === -1 ? "" : "s"} overdue`;
  if (d === 0) return "Due today";
  if (d === 1) return "Tomorrow";
  return `In ${d} days`;
}
function dueColor(d: number) {
  return d < 0 ? "#c0392b" : d === 0 ? "#d68910" : "#2e7d32";
}

function readVariant(): Variant {
  const v = new URLSearchParams(location.search).get("variant");
  return (VARIANTS.find((x) => x.key === v)?.key ?? "list") as Variant;
}

export function App() {
  const [variant, setVariant] = useState<Variant>(readVariant);
  const [plants, setPlants] = useState(START);
  const [today, setToday] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("variant", variant);
    history.replaceState(null, "", url);
  }, [variant]);

  const water = (id: number) => {
    const p = plants.find((x) => x.id === id)!;
    setPlants((ps) => ps.map((x) => (x.id === id ? { ...x, lastWatered: today } : x)));
    setToast(`Watered ${p.name} 💧`);
    setTimeout(() => setToast(null), 1500);
  };
  const snooze = (id: number) =>
    setPlants((ps) => ps.map((x) => (x.id === id ? { ...x, lastWatered: x.lastWatered + 1 } : x)));

  const due = plants.filter((p) => dueIn(p, today) <= 0);
  const props = { plants, today, water, snooze };

  return (
    <div style={s.page}>
      <div style={s.phone}>
        <div style={s.statusBar}>
          <span>9:41</span>
          <span>{DAY_NAMES[(today + 5) % 7]}, day {today}</span>
        </div>

        {due.length > 0 && (
          <div style={s.notification}>
            <b>🔔 Plant Reminder</b>
            <div>
              {due.length === 1 ? `${due[0].name} needs water` : `${due.length} plants need water: ${due.map((p) => p.name).join(", ")}`}
            </div>
          </div>
        )}

        <div style={s.screen}>
          {variant === "list" && <ListVariant {...props} />}
          {variant === "garden" && <GardenVariant {...props} />}
          {variant === "week" && <WeekVariant {...props} />}
        </div>
        {toast && <div style={s.toast}>{toast}</div>}
      </div>

      <div style={s.side}>
        <h3 style={{ marginTop: 0 }}>Prototype state</h3>
        <button style={s.btn} onClick={() => setToday((t) => t + 1)}>⏩ Next day</button>{" "}
        <button style={s.btn} onClick={() => { setToday(0); setPlants(START); }}>↺ Reset</button>
        <pre style={s.pre}>
          {JSON.stringify(
            { variant, today, plants: plants.map((p) => ({ name: p.name, every: p.everyDays, lastWatered: p.lastWatered, dueIn: dueIn(p, today) })) },
            null,
            1,
          )}
        </pre>
      </div>

      <div style={s.bar}>
        {VARIANTS.map((v) => (
          <button key={v.key} onClick={() => setVariant(v.key)} style={{ ...s.barBtn, ...(variant === v.key ? s.barActive : {}) }}>
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}

type VP = { plants: Plant[]; today: number; water: (id: number) => void; snooze: (id: number) => void };

// A: a to-do list. Only what needs water now is prominent; the rest is folded below.
function ListVariant({ plants, today, water, snooze }: VP) {
  const sorted = [...plants].sort((a, b) => dueIn(a, today) - dueIn(b, today));
  const now = sorted.filter((p) => dueIn(p, today) <= 0);
  const later = sorted.filter((p) => dueIn(p, today) > 0);
  return (
    <div>
      <h1 style={s.h1}>Today</h1>
      <p style={s.sub}>{now.length ? `${now.length} to water` : "All watered. Nice. ✨"}</p>
      {now.map((p) => (
        <div key={p.id} style={s.row}>
          <span style={{ fontSize: 30 }}>{p.emoji}</span>
          <div style={{ flex: 1 }}>
            <b>{p.name}</b>
            <div style={{ fontSize: 12, color: dueColor(dueIn(p, today)) }}>{dueText(dueIn(p, today))} · {p.room}</div>
          </div>
          <button style={s.ghost} onClick={() => snooze(p.id)}>Later</button>
          <button style={s.waterBtn} onClick={() => water(p.id)}>💧</button>
        </div>
      ))}
      <h4 style={{ color: "#777", margin: "20px 0 6px" }}>Coming up</h4>
      {later.map((p) => (
        <div key={p.id} style={{ ...s.row, opacity: 0.7 }}>
          <span style={{ fontSize: 22 }}>{p.emoji}</span>
          <div style={{ flex: 1 }}>{p.name}</div>
          <span style={{ fontSize: 12, color: "#555" }}>{dueText(dueIn(p, today))}</span>
        </div>
      ))}
      <button style={s.fab}>＋</button>
    </div>
  );
}

// B: a garden of cards, each with a "thirst" bar draining toward the next watering. Tap a card to water.
function GardenVariant({ plants, today, water }: VP) {
  return (
    <div>
      <h1 style={s.h1}>My plants</h1>
      <p style={s.sub}>Tap a thirsty plant to water it</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {plants.map((p) => {
          const d = dueIn(p, today);
          const level = Math.max(0, Math.min(1, d / p.everyDays));
          const thirsty = d <= 0;
          return (
            <button key={p.id} onClick={() => water(p.id)} style={{ ...s.card, borderColor: thirsty ? dueColor(d) : "#e5efe5" }}>
              <div style={{ fontSize: 44, filter: thirsty ? "saturate(0.4)" : "none" }}>{p.emoji}</div>
              <b>{p.name}</b>
              <div style={s.meter}>
                <div style={{ ...s.meterFill, width: `${level * 100}%`, background: thirsty ? dueColor(d) : "#4aa3df" }} />
              </div>
              <div style={{ fontSize: 11, color: dueColor(d) }}>{thirsty ? "Thirsty! " : ""}{dueText(d)}</div>
            </button>
          );
        })}
        <div style={{ ...s.card, borderStyle: "dashed", color: "#999", justifyContent: "center" }}>＋ Add plant</div>
      </div>
    </div>
  );
}

// C: a week planner. Each day lists who gets water, so you can see the load ahead.
function WeekVariant({ plants, today, water }: VP) {
  const days = Array.from({ length: 7 }, (_, i) => today + i);
  const onDay = (day: number) =>
    plants.filter((p) => {
      const d = dueIn(p, today);
      if (day === today) return d <= 0;
      const next = p.lastWatered + p.everyDays;
      return next > today && (day - next) % p.everyDays === 0 && day >= next;
    });
  return (
    <div>
      <h1 style={s.h1}>This week</h1>
      <p style={s.sub}>Your watering plan</p>
      {days.map((day) => {
        const list = onDay(day);
        const isToday = day === today;
        return (
          <div key={day} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <div style={{ width: 44, textAlign: "center", color: isToday ? "#2e7d32" : "#777", fontWeight: isToday ? 700 : 400 }}>
              <div style={{ fontSize: 11 }}>{isToday ? "TODAY" : DAY_NAMES[(day + 5) % 7].toUpperCase()}</div>
              <div style={{ fontSize: 20 }}>{(day % 30) + 11}</div>
            </div>
            <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
              {list.length === 0 && <span style={{ color: "#bbb", fontSize: 12 }}>Nothing to water</span>}
              {list.map((p) => (
                <span
                  key={p.id}
                  onClick={() => isToday && water(p.id)}
                  style={{ ...s.chip, background: isToday ? "#fdebd0" : "#eef6ee", cursor: isToday ? "pointer" : "default" }}
                >
                  {p.emoji} {p.name}{isToday ? " 💧" : ""}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  page: { fontFamily: "-apple-system, system-ui, sans-serif", background: "#f1f3f1", minHeight: "100vh", display: "flex", gap: 24, padding: "24px 24px 80px", justifyContent: "center", flexWrap: "wrap" },
  phone: { width: 360, height: 720, background: "#fff", borderRadius: 40, border: "10px solid #222", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" },
  statusBar: { display: "flex", justifyContent: "space-between", padding: "10px 22px 4px", fontSize: 12, fontWeight: 600 },
  notification: { margin: "4px 10px", padding: "8px 12px", background: "rgba(240,240,240,0.97)", borderRadius: 14, fontSize: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" },
  screen: { flex: 1, overflowY: "auto", padding: "8px 18px 18px", position: "relative" },
  h1: { margin: "8px 0 0", fontSize: 28 },
  sub: { margin: "2px 0 14px", color: "#777", fontSize: 13 },
  row: { display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid #f0f0f0" },
  waterBtn: { width: 44, height: 44, borderRadius: 22, border: "none", background: "#4aa3df", fontSize: 20, cursor: "pointer" },
  ghost: { border: "1px solid #ddd", background: "#fff", borderRadius: 14, padding: "4px 10px", fontSize: 12, cursor: "pointer" },
  fab: { position: "sticky", bottom: 0, float: "right", width: 52, height: 52, borderRadius: 26, border: "none", background: "#2e7d32", color: "#fff", fontSize: 26, marginTop: 16 },
  card: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: 12, border: "2px solid #e5efe5", borderRadius: 16, background: "#fafdfa", cursor: "pointer", font: "inherit", minHeight: 150 },
  meter: { width: "100%", height: 6, background: "#eee", borderRadius: 3, overflow: "hidden" },
  meterFill: { height: "100%" },
  chip: { padding: "4px 10px", borderRadius: 12, fontSize: 12 },
  toast: { position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#222", color: "#fff", padding: "8px 16px", borderRadius: 20, fontSize: 13 },
  side: { width: 300, background: "#fff", borderRadius: 12, padding: 16, alignSelf: "flex-start", fontSize: 13 },
  btn: { padding: "6px 12px", borderRadius: 8, border: "1px solid #ccc", background: "#fff", cursor: "pointer" },
  pre: { fontSize: 11, background: "#f6f6f6", padding: 8, borderRadius: 6, maxHeight: 500, overflow: "auto" },
  bar: { position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6, background: "#222", padding: 6, borderRadius: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.3)" },
  barBtn: { border: "none", background: "transparent", color: "#ccc", padding: "8px 14px", borderRadius: 18, cursor: "pointer", fontSize: 13, whiteSpace: "nowrap" },
  barActive: { background: "#fff", color: "#222" },
};
