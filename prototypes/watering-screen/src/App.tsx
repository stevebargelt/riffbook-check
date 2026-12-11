// PROTOTYPE — throwaway. Answers: "What should the watering screen look like?"
// Assumption (no spec yet): a screen for tracking which plants need water and logging a watering.
// Three radically different variants, switched by ?variant=a|b|c and the floating bar at the bottom.
// State lives in memory only.
import { useEffect, useState } from "react";

type Plant = {
  id: string;
  name: string;
  room: string;
  everyDays: number;
  lastWateredDaysAgo: number;
};

const seed: Plant[] = [
  { id: "1", name: "Monstera", room: "Living room", everyDays: 7, lastWateredDaysAgo: 8 },
  { id: "2", name: "Fiddle-leaf fig", room: "Living room", everyDays: 10, lastWateredDaysAgo: 10 },
  { id: "3", name: "Snake plant", room: "Bedroom", everyDays: 21, lastWateredDaysAgo: 5 },
  { id: "4", name: "Basil", room: "Kitchen", everyDays: 2, lastWateredDaysAgo: 3 },
  { id: "5", name: "Pothos", room: "Office", everyDays: 7, lastWateredDaysAgo: 4 },
  { id: "6", name: "Fern", room: "Bathroom", everyDays: 3, lastWateredDaysAgo: 2 },
];

const dueIn = (p: Plant) => p.everyDays - p.lastWateredDaysAgo; // <0 overdue, 0 today
const label = (d: number) =>
  d < 0 ? `${-d}d overdue` : d === 0 ? "Due today" : d === 1 ? "Tomorrow" : `In ${d} days`;
const tone = (d: number) => (d < 0 ? "#c0392b" : d === 0 ? "#d68910" : "#5d6d7e");

type Variant = "a" | "b" | "c";
const VARIANTS: { id: Variant; name: string }[] = [
  { id: "a", name: "A · Today checklist" },
  { id: "b", name: "B · Moisture cards" },
  { id: "c", name: "C · Week timeline" },
];

function readVariant(): Variant {
  const v = new URLSearchParams(location.search).get("variant");
  return v === "b" || v === "c" ? v : "a";
}

export function App() {
  const [variant, setVariant] = useState<Variant>(readVariant);
  const [plants, setPlants] = useState<Plant[]>(seed);
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("variant", variant);
    history.replaceState(null, "", url);
  }, [variant]);

  const water = (id: string) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWateredDaysAgo: 0 } : p)));
    const p = plants.find((x) => x.id === id);
    if (p) setLog((l) => [`Watered ${p.name}`, ...l].slice(0, 5));
  };
  const reset = () => {
    setPlants(seed);
    setLog([]);
  };

  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#f4f6f3", minHeight: "100vh", paddingBottom: 140 }}>
      <div style={{ maxWidth: 420, margin: "0 auto", padding: 16 }}>
        {variant === "a" && <TodayChecklist plants={sorted} water={water} />}
        {variant === "b" && <MoistureCards plants={sorted} water={water} />}
        {variant === "c" && <WeekTimeline plants={sorted} water={water} />}
      </div>

      {/* State readout + variant switcher */}
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, background: "#1f2a24", color: "#e8efe9", padding: "8px 12px", fontSize: 12 }}>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 6 }}>
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              onClick={() => setVariant(v.id)}
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: "none",
                cursor: "pointer",
                background: v.id === variant ? "#7bc47f" : "#34453a",
                color: v.id === variant ? "#10220f" : "#e8efe9",
                fontWeight: 600,
              }}
            >
              {v.name}
            </button>
          ))}
          <button onClick={reset} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #5a6b5f", background: "transparent", color: "#e8efe9", cursor: "pointer" }}>
            Reset
          </button>
        </div>
        <div style={{ fontFamily: "ui-monospace, monospace", opacity: 0.85, textAlign: "center" }}>
          variant={variant} · {plants.map((p) => `${p.name}:${dueIn(p)}`).join(" ")}
          {log.length > 0 && <> · last: {log[0]}</>}
        </div>
      </div>
    </div>
  );
}

type Props = { plants: Plant[]; water: (id: string) => void };

// A: a to-do list. Only what needs water now is prominent; the rest is collapsed below.
function TodayChecklist({ plants, water }: Props) {
  const due = plants.filter((p) => dueIn(p) <= 0);
  const later = plants.filter((p) => dueIn(p) > 0);
  return (
    <>
      <h1 style={{ fontSize: 26, margin: "8px 0 2px" }}>Water today</h1>
      <p style={{ margin: "0 0 16px", color: "#5d6d7e" }}>
        {due.length === 0 ? "All caught up 🌿" : `${due.length} plant${due.length > 1 ? "s" : ""} thirsty`}
      </p>
      {due.map((p) => (
        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "white", borderRadius: 12, padding: 14, marginBottom: 8, boxShadow: "0 1px 2px #0001" }}>
          <button
            onClick={() => water(p.id)}
            aria-label={`Water ${p.name}`}
            style={{ width: 32, height: 32, borderRadius: 16, border: "2px solid #2e86c1", background: "white", cursor: "pointer", fontSize: 16 }}
          >
            💧
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{p.name}</div>
            <div style={{ fontSize: 13, color: "#5d6d7e" }}>{p.room}</div>
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: tone(dueIn(p)) }}>{label(dueIn(p))}</span>
        </div>
      ))}
      <h2 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: 1, color: "#5d6d7e", marginTop: 24 }}>Coming up</h2>
      {later.map((p) => (
        <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 4px", borderBottom: "1px solid #dde3dc", fontSize: 14 }}>
          <span>{p.name}</span>
          <span style={{ color: tone(dueIn(p)) }}>{label(dueIn(p))}</span>
        </div>
      ))}
    </>
  );
}

// B: every plant gets a card with a "water level" gauge that drains over its interval.
function MoistureCards({ plants, water }: Props) {
  return (
    <>
      <h1 style={{ fontSize: 26, margin: "8px 0 16px" }}>My plants</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {plants.map((p) => {
          const level = Math.max(0, Math.min(1, 1 - p.lastWateredDaysAgo / p.everyDays));
          const d = dueIn(p);
          return (
            <div key={p.id} style={{ background: "white", borderRadius: 16, padding: 12, boxShadow: "0 1px 3px #0001", display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                <div style={{ width: 18, height: 64, borderRadius: 9, background: "#e3ecf2", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${level * 100}%`, background: d < 0 ? "#e59866" : "#5dade2", transition: "height .4s" }} />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: "#5d6d7e" }}>{p.room}</div>
                  <div style={{ fontSize: 12, color: tone(d), fontWeight: 600 }}>{label(d)}</div>
                </div>
              </div>
              <button
                onClick={() => water(p.id)}
                style={{ border: "none", borderRadius: 10, padding: "8px 0", background: d <= 0 ? "#2e86c1" : "#e3ecf2", color: d <= 0 ? "white" : "#2e4053", fontWeight: 600, cursor: "pointer" }}
              >
                Water
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

// C: plan the week. Plants sit on the day they're due; overdue piles up on "Today".
function WeekTimeline({ plants, water }: Props) {
  const days = ["Today", "Tomorrow", "+2", "+3", "+4", "+5", "+6"];
  return (
    <>
      <h1 style={{ fontSize: 26, margin: "8px 0 16px" }}>This week</h1>
      {days.map((day, i) => {
        const here = plants.filter((p) => Math.max(0, dueIn(p)) === i);
        return (
          <div key={day} style={{ display: "flex", gap: 12, minHeight: 44 }}>
            <div style={{ width: 72, paddingTop: 10, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? "#1f2a24" : "#5d6d7e", fontSize: 14 }}>{day}</div>
            <div style={{ borderLeft: "2px solid #c9d4c8", paddingLeft: 12, flex: 1, paddingBottom: 8, display: "flex", flexWrap: "wrap", gap: 6, alignContent: "flex-start", paddingTop: 6 }}>
              {here.map((p) => (
                <button
                  key={p.id}
                  onClick={() => i === 0 && water(p.id)}
                  title={i === 0 ? "Tap to water" : `Due ${label(dueIn(p)).toLowerCase()}`}
                  style={{
                    border: "none",
                    borderRadius: 999,
                    padding: "6px 12px",
                    background: dueIn(p) < 0 ? "#fadbd8" : i === 0 ? "#d6eaf8" : "white",
                    color: "#1f2a24",
                    cursor: i === 0 ? "pointer" : "default",
                    boxShadow: "0 1px 2px #0001",
                    fontSize: 14,
                  }}
                >
                  {i === 0 && "💧 "}
                  {p.name}
                  {dueIn(p) < 0 && <span style={{ color: "#c0392b", fontSize: 12 }}> · {label(dueIn(p))}</span>}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <p style={{ fontSize: 12, color: "#5d6d7e" }}>Plants due later than a week aren't shown.</p>
    </>
  );
}
