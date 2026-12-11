// PROTOTYPE, throwaway. Question: what should the watering screen look like?
// Three structurally different variants of the iPhone watering screen, switchable via ?variant=A|B|C
// (or the bottom bar / arrow keys). State is in memory only.
// Rule under test (owner agreed): tapping "Watered" restarts that plant's interval from the moment of the tap.
import { useEffect, useState } from "react";

type Plant = { id: number; name: string; emoji: string; room: string; intervalDays: number; lastWatered: number };

const DAY = 86_400_000;
const NOW0 = Date.now();
const seed: Plant[] = [
  { id: 1, name: "Monstera", emoji: "🌿", room: "Living room", intervalDays: 7, lastWatered: NOW0 - 9 * DAY },
  { id: 2, name: "Fiddle-leaf fig", emoji: "🌳", room: "Living room", intervalDays: 10, lastWatered: NOW0 - 10 * DAY },
  { id: 3, name: "Pothos", emoji: "🍃", room: "Kitchen", intervalDays: 5, lastWatered: NOW0 - 3 * DAY },
  { id: 4, name: "Snake plant", emoji: "🪴", room: "Bedroom", intervalDays: 14, lastWatered: NOW0 - 4 * DAY },
  { id: 5, name: "Calathea", emoji: "🌱", room: "Bathroom", intervalDays: 4, lastWatered: NOW0 - 5 * DAY },
  { id: 6, name: "Cactus", emoji: "🌵", room: "Office", intervalDays: 21, lastWatered: NOW0 - 2 * DAY },
];

const nextDue = (p: Plant) => p.lastWatered + p.intervalDays * DAY;
const daysLeft = (p: Plant, now: number) => Math.round((nextDue(p) - now) / DAY);
const dueLabel = (d: number) => (d < 0 ? `${-d}d overdue` : d === 0 ? "Due today" : d === 1 ? "Tomorrow" : `In ${d} days`);
const fmt = (t: number) => new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
// Owner: reminders fire at a fixed time of day (the day comes from the tap + interval).
const REMINDER_TIME = "9:00 AM";
const fmtReminder = (t: number) => `${fmt(t)}, ${REMINDER_TIME}`;

type VProps = { plants: Plant[]; now: number; water: (id: number) => void };

// ---------- Variant A: sorted list, swipe-less, button per row ----------
function VariantA({ plants, now, water }: VProps) {
  const sorted = [...plants].sort((a, b) => nextDue(a) - nextDue(b));
  const due = sorted.filter((p) => daysLeft(p, now) <= 0);
  const later = sorted.filter((p) => daysLeft(p, now) > 0);
  const Row = ({ p }: { p: Plant }) => {
    const d = daysLeft(p, now);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid #eee", background: "#fff" }}>
        <div style={{ fontSize: 28 }}>{p.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600 }}>{p.name}</div>
          <div style={{ fontSize: 13, color: d < 0 ? "#d33" : d === 0 ? "#c77700" : "#888" }}>
            {dueLabel(d)} · every {p.intervalDays}d
          </div>
        </div>
        <button onClick={() => water(p.id)} style={btn(d <= 0 ? "#1a8cff" : "#e8f1ff", d <= 0 ? "#fff" : "#1a8cff")}>
          Watered
        </button>
      </div>
    );
  };
  return (
    <div style={{ background: "#f2f2f7", minHeight: "100%" }}>
      <div style={{ padding: "16px 16px 8px", fontSize: 32, fontWeight: 800 }}>Watering</div>
      <Section title={`Needs water (${due.length})`} />
      {due.length ? due.map((p) => <Row key={p.id} p={p} />) : <Empty text="All caught up 🎉" />}
      <Section title="Coming up" />
      {later.map((p) => <Row key={p.id} p={p} />)}
    </div>
  );
}

// ---------- Variant B: one plant at a time, focus card ----------
function VariantB({ plants, now, water }: VProps) {
  const due = [...plants].filter((p) => daysLeft(p, now) <= 0).sort((a, b) => nextDue(a) - nextDue(b));
  const [skipped, setSkipped] = useState<number[]>([]);
  const queue = due.filter((p) => !skipped.includes(p.id));
  const p = queue[0];
  const upcoming = [...plants].filter((x) => daysLeft(x, now) > 0).sort((a, b) => nextDue(a) - nextDue(b))[0];
  return (
    <div style={{ background: "linear-gradient(#e6f7ec, #fff)", minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: 24, boxSizing: "border-box" }}>
      <div style={{ fontSize: 15, color: "#2e7d4f", fontWeight: 600 }}>
        {queue.length ? `${due.length - queue.length + 1} of ${due.length} to water` : "Today"}
      </div>
      {p ? (
        <>
          <div style={{ fontSize: 120, marginTop: 40 }}>{p.emoji}</div>
          <div style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>{p.name}</div>
          <div style={{ color: "#666" }}>{p.room}</div>
          <div style={{ marginTop: 12, color: "#d33", fontWeight: 600 }}>{dueLabel(daysLeft(p, now))}</div>
          <div style={{ flex: 1 }} />
          <button
            onClick={() => water(p.id)}
            style={{ width: 150, height: 150, borderRadius: "50%", border: "none", background: "#1a8cff", color: "#fff", fontSize: 20, fontWeight: 700, boxShadow: "0 10px 30px #1a8cff66", cursor: "pointer" }}
          >
            💧<br />Watered
          </button>
          <div style={{ fontSize: 13, color: "#888", marginTop: 10 }}>Next reminder: {fmtReminder(now + p.intervalDays * DAY)}</div>
          <button onClick={() => setSkipped([...skipped, p.id])} style={{ marginTop: 16, background: "none", border: "none", color: "#888", fontSize: 15, cursor: "pointer" }}>
            Not now →
          </button>
        </>
      ) : (
        <>
          <div style={{ fontSize: 100, marginTop: 80 }}>✨</div>
          <div style={{ fontSize: 26, fontWeight: 800 }}>Everyone's watered</div>
          {upcoming && (
            <div style={{ color: "#666", marginTop: 8 }}>
              Next up: {upcoming.name}, {dueLabel(daysLeft(upcoming, now)).toLowerCase()}
            </div>
          )}
          {skipped.length > 0 && (
            <button onClick={() => setSkipped([])} style={{ ...btn("#e8f1ff", "#1a8cff"), marginTop: 20 }}>
              Show {skipped.length} skipped
            </button>
          )}
        </>
      )}
    </div>
  );
}

// ---------- Variant C: grid of thirst rings, tap a tile to water ----------
function VariantC({ plants, now, water }: VProps) {
  const [flash, setFlash] = useState<number | null>(null);
  return (
    <div style={{ background: "#14201a", color: "#eaf5ee", minHeight: "100%", padding: 16, boxSizing: "border-box" }}>
      <div style={{ fontSize: 28, fontWeight: 800, margin: "8px 0 4px" }}>My jungle</div>
      <div style={{ fontSize: 13, color: "#8fb39d", marginBottom: 16 }}>Tap a plant when you've watered it</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {plants.map((p) => {
          const elapsed = Math.min(1, (now - p.lastWatered) / (p.intervalDays * DAY));
          const d = daysLeft(p, now);
          const color = d < 0 ? "#ff5c5c" : d === 0 ? "#ffb020" : "#3ccf7a";
          const r = 38, c = 2 * Math.PI * r;
          return (
            <button
              key={p.id}
              onClick={() => { water(p.id); setFlash(p.id); setTimeout(() => setFlash(null), 600); }}
              style={{ background: flash === p.id ? "#1a8cff33" : "#1f2e26", border: "none", borderRadius: 18, padding: 14, color: "inherit", cursor: "pointer", transition: "background .3s" }}
            >
              <div style={{ position: "relative", width: 90, height: 90, margin: "0 auto" }}>
                <svg width="90" height="90" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="45" cy="45" r={r} stroke="#2c3e33" strokeWidth="7" fill="none" />
                  <circle cx="45" cy="45" r={r} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - elapsed)} style={{ transition: "stroke-dashoffset .5s" }} />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 38 }}>{flash === p.id ? "💧" : p.emoji}</div>
              </div>
              <div style={{ fontWeight: 700, marginTop: 8 }}>{p.name}</div>
              <div style={{ fontSize: 12, color }}>{dueLabel(d)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- shared bits ----------
const btn = (bg: string, fg: string): React.CSSProperties => ({ background: bg, color: fg, border: "none", borderRadius: 999, padding: "8px 14px", fontWeight: 600, fontSize: 14, cursor: "pointer" });
const Section = ({ title }: { title: string }) => <div style={{ padding: "16px 16px 6px", fontSize: 13, color: "#888", textTransform: "uppercase" }}>{title}</div>;
const Empty = ({ text }: { text: string }) => <div style={{ padding: 16, background: "#fff", color: "#888" }}>{text}</div>;

const VARIANTS = [
  { key: "A", name: "Sorted list", C: VariantA },
  { key: "B", name: "One at a time", C: VariantB },
  { key: "C", name: "Thirst-ring grid", C: VariantC },
];

export function App() {
  const [variant, setVariant] = useState(() => new URLSearchParams(location.search).get("variant") ?? "A");
  const [plants, setPlants] = useState(seed);
  const [now, setNow] = useState(NOW0);
  const [log, setLog] = useState<string[]>([]);

  const go = (dir: number) => {
    const i = VARIANTS.findIndex((v) => v.key === variant);
    const next = VARIANTS[(i + dir + VARIANTS.length) % VARIANTS.length].key;
    const u = new URL(location.href);
    u.searchParams.set("variant", next);
    history.replaceState(null, "", u);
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

  const water = (id: number) => {
    const p = plants.find((x) => x.id === id)!;
    setPlants(plants.map((x) => (x.id === id ? { ...x, lastWatered: now } : x)));
    setLog([`${p.name} watered ${fmt(now)} → next reminder ${fmtReminder(now + p.intervalDays * DAY)}`, ...log].slice(0, 5));
  };

  const V = VARIANTS.find((v) => v.key === variant) ?? VARIANTS[0];

  return (
    <div style={{ fontFamily: "-apple-system, system-ui, sans-serif", display: "flex", gap: 32, justifyContent: "center", alignItems: "flex-start", padding: "24px 16px 96px", background: "#ddd", minHeight: "100vh", boxSizing: "border-box", flexWrap: "wrap" }}>
      {/* iPhone frame */}
      <div style={{ width: 390, height: 780, borderRadius: 48, border: "12px solid #111", overflow: "hidden", background: "#fff", boxShadow: "0 20px 50px #0004", display: "flex", flexDirection: "column" }}>
        <div style={{ height: 40, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 24px", fontSize: 14, fontWeight: 600, background: "#000", color: "#fff" }}>
          <span>9:41</span><span>●●● 🔋</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          <V.C plants={plants} now={now} water={water} />
        </div>
      </div>

      {/* State panel (prototype only) */}
      <div style={{ width: 320, fontSize: 13, background: "#fff", borderRadius: 12, padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Prototype state</div>
        <div style={{ color: "#666", marginBottom: 8 }}>Today: {fmt(now)}. "Watered" restarts the interval from the tap; reminders fire at {REMINDER_TIME}.</div>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          <button style={btn("#eee", "#333")} onClick={() => setNow(now + DAY)}>+1 day</button>
          <button style={btn("#eee", "#333")} onClick={() => setNow(now + 3 * DAY)}>+3 days</button>
          <button style={btn("#eee", "#333")} onClick={() => { setNow(NOW0); setPlants(seed); setLog([]); }}>Reset</button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ textAlign: "left", color: "#888" }}><th>Plant</th><th>Every</th><th>Last</th><th>Next</th></tr></thead>
          <tbody>
            {[...plants].sort((a, b) => nextDue(a) - nextDue(b)).map((p) => (
              <tr key={p.id} style={{ borderTop: "1px solid #eee" }}>
                <td>{p.name}</td><td>{p.intervalDays}d</td><td>{fmt(p.lastWatered)}</td>
                <td style={{ color: daysLeft(p, now) < 0 ? "#d33" : undefined }}>{fmt(nextDue(p))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ fontWeight: 700, margin: "12px 0 4px" }}>Log</div>
        {log.length ? log.map((l, i) => <div key={i} style={{ color: "#555" }}>{l}</div>) : <div style={{ color: "#aaa" }}>Tap "Watered" on a plant.</div>}
      </div>

      {/* Variant switcher (prototype only) */}
      {(import.meta as unknown as { env: { DEV: boolean } }).env.DEV && (
        <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "#111", color: "#fff", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", boxShadow: "0 6px 20px #0006", zIndex: 99 }}>
          <button onClick={() => go(-1)} style={btn("#333", "#fff")}>←</button>
          <span style={{ fontWeight: 600, minWidth: 170, textAlign: "center" }}>{V.key} ({V.name})</span>
          <button onClick={() => go(1)} style={btn("#333", "#fff")}>→</button>
        </div>
      )}
    </div>
  );
}
