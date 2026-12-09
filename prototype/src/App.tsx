// PROTOTYPE: throwaway. Question: what should the plant watering screen look like?
// Three structurally different variants of one watering screen, switchable via ?variant=A|B|C,
// the floating bar, or the ← → keys.
// Assumption (the open interview question): each plant has a fixed interval, "every N days".
// State lives in memory only. "Next day" in the bar moves time forward so you can watch plants come due.
import { useEffect, useState, type CSSProperties } from "react";

type Plant = {
  id: string;
  name: string;
  emoji: string;
  everyDays: number;
  lastWatered: number; // day number; today starts at 0
  snoozedUntil: number | null; // only variant B can snooze
};

const START: Plant[] = [
  { id: "monstera", name: "Monstera", emoji: "🪴", everyDays: 7, lastWatered: -8, snoozedUntil: null },
  { id: "basil", name: "Basil", emoji: "🌿", everyDays: 2, lastWatered: -2, snoozedUntil: null },
  { id: "fern", name: "Boston fern", emoji: "🌱", everyDays: 3, lastWatered: -1, snoozedUntil: null },
  { id: "pothos", name: "Pothos", emoji: "🍃", everyDays: 5, lastWatered: -4, snoozedUntil: null },
  { id: "cactus", name: "Cactus", emoji: "🌵", everyDays: 14, lastWatered: -5, snoozedUntil: null },
];

const BASE = new Date();
const dayLabel = (day: number, today: number) =>
  day === today
    ? "Today"
    : day === today + 1
      ? "Tomorrow"
      : new Date(BASE.getFullYear(), BASE.getMonth(), BASE.getDate() + day).toLocaleDateString(undefined, {
          weekday: "short",
        });
const longDate = (day: number) =>
  new Date(BASE.getFullYear(), BASE.getMonth(), BASE.getDate() + day).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

const daysLeft = (p: Plant, today: number) => p.lastWatered + p.everyDays - today;
const wateredToday = (p: Plant, today: number) => p.lastWatered === today;
const isDue = (p: Plant, today: number) => daysLeft(p, today) <= 0;
const status = (n: number) =>
  n < 0 ? `${-n} day${n === -1 ? "" : "s"} overdue` : n === 0 ? "Due today" : n === 1 ? "Tomorrow" : `In ${n} days`;

type ViewProps = {
  plants: Plant[];
  today: number;
  water: (id: string) => void;
  snooze: (id: string) => void;
};

const phone: CSSProperties = {
  maxWidth: 390,
  margin: "0 auto",
  minHeight: "100vh",
  padding: "24px 18px 120px",
  boxSizing: "border-box",
  fontFamily: "-apple-system, system-ui, sans-serif",
  color: "#1f2a1f",
};

// ---------- Variant A: today's checklist ----------
function VariantA({ plants, today, water }: ViewProps) {
  const due = plants.filter((p) => isDue(p, today)).sort((a, b) => daysLeft(a, today) - daysLeft(b, today));
  const done = plants.filter((p) => wateredToday(p, today));
  const later = plants
    .filter((p) => !isDue(p, today) && !wateredToday(p, today))
    .sort((a, b) => daysLeft(a, today) - daysLeft(b, today));
  const row: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 0",
    borderBottom: "1px solid #e6ebe4",
  };
  return (
    <main style={{ ...phone, background: "#fbfcfa" }}>
      <p style={{ margin: 0, color: "#6b7a68", fontSize: 14 }}>{longDate(today)}</p>
      <h1 style={{ margin: "4px 0 20px", fontSize: 28 }}>
        {due.length ? `Water ${due.length} plant${due.length === 1 ? "" : "s"}` : "Nothing to water"}
      </h1>

      {due.map((p) => {
        const n = daysLeft(p, today);
        return (
          <div key={p.id} style={row}>
            <span style={{ fontSize: 28 }}>{p.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontSize: 13, color: n < 0 ? "#b4412f" : "#6b7a68" }}>
                {status(n)} · every {p.everyDays} days
              </div>
            </div>
            <button
              onClick={() => water(p.id)}
              style={{
                border: "none",
                borderRadius: 999,
                padding: "10px 16px",
                background: "#2f7d4f",
                color: "white",
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              💧 Watered
            </button>
          </div>
        );
      })}

      {done.length > 0 && (
        <>
          <h2 style={{ fontSize: 13, textTransform: "uppercase", color: "#6b7a68", margin: "24px 0 0" }}>
            Done today
          </h2>
          {done.map((p) => (
            <div key={p.id} style={{ ...row, opacity: 0.55 }}>
              <span style={{ fontSize: 22 }}>{p.emoji}</span>
              <span style={{ flex: 1, textDecoration: "line-through" }}>{p.name}</span>
              <span>✓</span>
            </div>
          ))}
        </>
      )}

      <h2 style={{ fontSize: 13, textTransform: "uppercase", color: "#6b7a68", margin: "24px 0 0" }}>Coming up</h2>
      {later.map((p) => (
        <div key={p.id} style={{ ...row, color: "#6b7a68" }}>
          <span style={{ fontSize: 22 }}>{p.emoji}</span>
          <span style={{ flex: 1 }}>{p.name}</span>
          <span style={{ fontSize: 14 }}>{status(daysLeft(p, today))}</span>
        </div>
      ))}
    </main>
  );
}

// ---------- Variant B: one plant at a time ----------
function VariantB({ plants, today, water, snooze }: ViewProps) {
  const queue = plants
    .filter((p) => isDue(p, today) && !wateredToday(p, today) && (p.snoozedUntil ?? -Infinity) <= today)
    .sort((a, b) => daysLeft(a, today) - daysLeft(b, today));
  const current = queue[0];
  const next = plants
    .filter((p) => !isDue(p, today))
    .sort((a, b) => daysLeft(a, today) - daysLeft(b, today))[0];

  return (
    <main
      style={{
        ...phone,
        background: "linear-gradient(#e7f3ea, #cfe6d6)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      {current ? (
        <>
          <p style={{ margin: 0, color: "#4d6a55", fontSize: 14 }}>
            {queue.length} plant{queue.length === 1 ? "" : "s"} thirsty
          </p>
          <div style={{ fontSize: 140, margin: "40px 0 8px", lineHeight: 1 }}>{current.emoji}</div>
          <h1 style={{ margin: 0, fontSize: 34 }}>{current.name}</h1>
          <p
            style={{
              margin: "8px 0 0",
              fontSize: 17,
              color: daysLeft(current, today) < 0 ? "#b4412f" : "#4d6a55",
            }}
          >
            {status(daysLeft(current, today))}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "#4d6a55" }}>
            Every {current.everyDays} days · last watered {today - current.lastWatered} days ago
          </p>
          <div style={{ marginTop: "auto", width: "100%", display: "grid", gap: 10, paddingTop: 48 }}>
            <button
              onClick={() => water(current.id)}
              style={{
                border: "none",
                borderRadius: 18,
                padding: "20px",
                background: "#1f6b40",
                color: "white",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              💧 I watered it
            </button>
            <button
              onClick={() => snooze(current.id)}
              style={{
                border: "2px solid #1f6b40",
                borderRadius: 18,
                padding: "14px",
                background: "transparent",
                color: "#1f6b40",
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              Soil's still damp: ask me tomorrow
            </button>
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: 96, marginTop: 80 }}>🎉</div>
          <h1 style={{ fontSize: 30, margin: "16px 0 8px" }}>All watered</h1>
          {next && (
            <p style={{ color: "#4d6a55", margin: 0 }}>
              Next up: {next.emoji} {next.name}, {status(daysLeft(next, today)).toLowerCase()}
            </p>
          )}
        </>
      )}
    </main>
  );
}

// ---------- Variant C: week schedule matrix ----------
function VariantC({ plants, today, water }: ViewProps) {
  const days = Array.from({ length: 7 }, (_, i) => today + i);
  const cell: CSSProperties = {
    width: 38,
    height: 38,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    fontSize: 16,
  };
  // With a fixed interval, a plant is due on its next due day and every N days after that.
  const dueOn = (p: Plant, day: number) => {
    const first = Math.max(today, p.lastWatered + p.everyDays);
    return day >= first && (day - first) % p.everyDays === 0;
  };

  return (
    <main style={{ ...phone, background: "#ffffff", padding: "24px 10px 120px" }}>
      <h1 style={{ margin: "0 8px 4px", fontSize: 24 }}>This week</h1>
      <p style={{ margin: "0 8px 16px", color: "#777", fontSize: 14 }}>Tap a drop in today's column once it's watered.</p>
      <div style={{ display: "grid", gridTemplateColumns: "92px repeat(7, 38px)", gap: 3, alignItems: "center" }}>
        <div />
        {days.map((d) => (
          <div
            key={d}
            style={{
              fontSize: 11,
              textAlign: "center",
              fontWeight: d === today ? 700 : 400,
              color: d === today ? "#1f6b40" : "#888",
            }}
          >
            {d === today ? "Today" : dayLabel(d, today)}
          </div>
        ))}
        {plants.map((p) => (
          <PlantRow key={p.id} plant={p} days={days} today={today} cell={cell} dueOn={dueOn} water={water} />
        ))}
      </div>
      <p style={{ margin: "20px 8px 0", color: "#777", fontSize: 13 }}>
        💧 due · <span style={{ color: "#b4412f" }}>red</span> overdue · ✓ watered today
      </p>
    </main>
  );
}

function PlantRow({
  plant: p,
  days,
  today,
  cell,
  dueOn,
  water,
}: {
  plant: Plant;
  days: number[];
  today: number;
  cell: CSSProperties;
  dueOn: (p: Plant, day: number) => boolean;
  water: (id: string) => void;
}) {
  const n = daysLeft(p, today);
  return (
    <>
      <div style={{ fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {p.emoji} {p.name}
        <div style={{ fontSize: 11, color: "#999" }}>every {p.everyDays}d</div>
      </div>
      {days.map((d) => {
        const isToday = d === today;
        const base: CSSProperties = { ...cell, background: isToday ? "#eef6f0" : "#f6f6f6" };
        if (isToday && wateredToday(p, today))
          return <div key={d} style={{ ...base, color: "#1f6b40" }}>✓</div>;
        if (!dueOn(p, d)) return <div key={d} style={base} />;
        if (isToday)
          return (
            <button
              key={d}
              onClick={() => water(p.id)}
              title={status(n)}
              style={{
                ...base,
                border: "none",
                background: n < 0 ? "#f6d8d2" : "#cfe6d6",
                cursor: "pointer",
              }}
            >
              💧{n < 0 && <sup style={{ color: "#b4412f", fontSize: 10 }}>{-n}</sup>}
            </button>
          );
        return <div key={d} style={{ ...base, opacity: 0.5 }}>💧</div>;
      })}
    </>
  );
}

// ---------- Prototype switcher (not part of any design) ----------
const VARIANTS = [
  { key: "A", name: "Today checklist", View: VariantA },
  { key: "B", name: "One at a time", View: VariantB },
  { key: "C", name: "Week schedule", View: VariantC },
];

function readVariant() {
  const v = new URLSearchParams(window.location.search).get("variant")?.toUpperCase();
  const i = VARIANTS.findIndex((x) => x.key === v);
  return i < 0 ? 0 : i;
}

export function App() {
  const [index, setIndex] = useState(readVariant);
  const [today, setToday] = useState(0);
  const [plants, setPlants] = useState(START);
  const [showState, setShowState] = useState(false);

  const go = (step: number) =>
    setIndex((i) => {
      const next = (i + step + VARIANTS.length) % VARIANTS.length;
      const url = new URL(window.location.href);
      url.searchParams.set("variant", VARIANTS[next].key);
      window.history.replaceState(null, "", url);
      return next;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const water = (id: string) =>
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: today, snoozedUntil: null } : p)));
  const snooze = (id: string) =>
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, snoozedUntil: today + 1 } : p)));

  const { key, name, View } = VARIANTS[index];
  const barButton: CSSProperties = {
    background: "transparent",
    color: "white",
    border: "1px solid #555",
    borderRadius: 999,
    padding: "4px 10px",
    fontSize: 13,
    cursor: "pointer",
  };

  return (
    <>
      <View plants={plants} today={today} water={water} snooze={snooze} />
      {!import.meta.env.PROD && (
        <>
          {showState && (
            <pre
              style={{
                position: "fixed",
                bottom: 70,
                left: "50%",
                transform: "translateX(-50%)",
                background: "#111",
                color: "#9fe0b0",
                padding: 12,
                borderRadius: 10,
                fontSize: 11,
                margin: 0,
                maxWidth: 420,
                width: "calc(100% - 24px)",
                boxSizing: "border-box",
                overflow: "auto",
              }}
            >
              {`today = day ${today} (${longDate(today)})\n\n` +
                plants
                  .map(
                    (p) =>
                      `${p.name.padEnd(12)} every ${String(p.everyDays).padStart(2)}d  last ${p.lastWatered}  ` +
                      `${status(daysLeft(p, today))}${p.snoozedUntil !== null ? `  snoozed→${p.snoozedUntil}` : ""}`,
                  )
                  .join("\n")}
            </pre>
          )}
          <div
            style={{
              position: "fixed",
              bottom: 16,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#111",
              color: "white",
              padding: "8px 12px",
              borderRadius: 999,
              boxShadow: "0 6px 20px rgba(0,0,0,.35)",
              fontFamily: "system-ui, sans-serif",
              fontSize: 13,
              whiteSpace: "nowrap",
            }}
          >
            <button style={barButton} onClick={() => go(-1)}>‹</button>
            <span style={{ minWidth: 130, textAlign: "center" }}>
              {key} ({name})
            </span>
            <button style={barButton} onClick={() => go(1)}>›</button>
            <span style={{ width: 1, height: 18, background: "#444" }} />
            <button style={barButton} onClick={() => setToday((d) => d + 1)}>Next day</button>
            <button
              style={barButton}
              onClick={() => {
                setToday(0);
                setPlants(START);
              }}
            >
              Reset
            </button>
            <button style={barButton} onClick={() => setShowState((s) => !s)}>State</button>
          </div>
        </>
      )}
    </>
  );
}
