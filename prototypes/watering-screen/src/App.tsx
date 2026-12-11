// PROTOTYPE — throwaway. Answers: "What should the watering screen (and its settings) look like?"
// Assumption: houseplants (asked the owner as q4). State is in memory only.
// Switch screen/variant from the bottom bar, or via ?screen=watering|settings&v=a|b|c
import { useState, type CSSProperties, type ReactNode } from "react";

type Plant = { id: number; name: string; room: string; everyDays: number; lastWatered: number; ml: number };

const TODAY = 0; // day offsets: lastWatered is "days ago" as a negative number
const seed: Plant[] = [
  { id: 1, name: "Monstera", room: "Living room", everyDays: 7, lastWatered: -8, ml: 500 },
  { id: 2, name: "Fiddle-leaf fig", room: "Living room", everyDays: 7, lastWatered: -7, ml: 400 },
  { id: 3, name: "Pothos", room: "Kitchen", everyDays: 5, lastWatered: -3, ml: 250 },
  { id: 4, name: "Snake plant", room: "Bedroom", everyDays: 14, lastWatered: -15, ml: 200 },
  { id: 5, name: "Calathea", room: "Bathroom", everyDays: 4, lastWatered: -2, ml: 200 },
  { id: 6, name: "Basil", room: "Kitchen", everyDays: 2, lastWatered: -1, ml: 100 },
];

const dueIn = (p: Plant) => p.lastWatered + p.everyDays - TODAY; // <0 overdue, 0 today
const dueLabel = (d: number) => (d < 0 ? `${-d}d overdue` : d === 0 ? "Due today" : d === 1 ? "Tomorrow" : `In ${d} days`);
const dueColor = (d: number) => (d < 0 ? "#c0392b" : d === 0 ? "#d68910" : "#5d6d7e");

type Settings = {
  reminderTime: string;
  notify: boolean;
  units: "ml" | "oz";
  groupBy: "due" | "room";
  skipWhenRainy: boolean;
  snoozeHours: number;
};

const params = new URLSearchParams(location.search);

export function App() {
  const [screen, setScreen] = useState<"watering" | "settings">((params.get("screen") as "settings") || "watering");
  const [variant, setVariant] = useState(params.get("v") || "a");
  const [plants, setPlants] = useState(seed);
  const [settings, setSettings] = useState<Settings>({
    reminderTime: "08:00", notify: true, units: "ml", groupBy: "due", skipWhenRainy: false, snoozeHours: 4,
  });
  const [log, setLog] = useState<string[]>([]);

  const go = (s: typeof screen, v: string) => {
    setScreen(s); setVariant(v);
    history.replaceState(null, "", `?screen=${s}&v=${v}`);
  };
  const water = (id: number) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: TODAY } : p)));
    setLog((l) => [`Watered ${plants.find((p) => p.id === id)!.name}`, ...l].slice(0, 5));
  };
  const snooze = (id: number) => {
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: p.lastWatered + 1 } : p)));
    setLog((l) => [`Snoozed ${plants.find((p) => p.id === id)!.name} 1 day`, ...l].slice(0, 5));
  };
  const amount = (ml: number) => (settings.units === "ml" ? `${ml} ml` : `${Math.round(ml / 29.6)} oz`);
  const ctx = { plants, water, snooze, amount, settings };

  const variants = screen === "watering"
    ? { a: "Today list", b: "Week strip", c: "One at a time" }
    : { a: "Grouped list", b: "Per-plant table" };
  const v = variant in variants ? variant : "a";

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#eef2ee", minHeight: "100vh", paddingBottom: 120 }}>
      <div style={phone}>
        {screen === "watering" && v === "a" && <TodayList {...ctx} />}
        {screen === "watering" && v === "b" && <WeekStrip {...ctx} />}
        {screen === "watering" && v === "c" && <OneAtATime {...ctx} />}
        {screen === "settings" && v === "a" && <SettingsGrouped settings={settings} set={setSettings} />}
        {screen === "settings" && v === "b" && <SettingsTable plants={plants} setPlants={setPlants} settings={settings} set={setSettings} />}
      </div>

      {/* Surfaced state */}
      <pre style={statePanel}>
        {JSON.stringify({ screen, variant: v, settings, lastActions: log,
          plants: plants.map((p) => `${p.name}: every ${p.everyDays}d, ${dueLabel(dueIn(p))}`) }, null, 1)}
      </pre>

      {/* Floating switcher */}
      <div style={bar}>
        {(["watering", "settings"] as const).map((s) => (
          <button key={s} onClick={() => go(s, "a")} style={pill(screen === s, "#1e8449")}>{s}</button>
        ))}
        <span style={{ width: 1, height: 24, background: "#ccc", margin: "0 6px" }} />
        {Object.entries(variants).map(([k, label]) => (
          <button key={k} onClick={() => go(screen, k)} style={pill(v === k, "#2e4053")}>{k.toUpperCase()} · {label}</button>
        ))}
      </div>
    </div>
  );
}

type Ctx = { plants: Plant[]; water: (id: number) => void; snooze: (id: number) => void; amount: (ml: number) => string; settings: Settings };

/* ---------- Watering A: today list, grouped by due or room ---------- */
function TodayList({ plants, water, snooze, amount, settings }: Ctx) {
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const groups: Record<string, Plant[]> = {};
  for (const p of sorted) {
    const key = settings.groupBy === "room" ? p.room : dueIn(p) <= 0 ? "Needs water" : "Coming up";
    (groups[key] ||= []).push(p);
  }
  const dueCount = plants.filter((p) => dueIn(p) <= 0).length;
  return (
    <>
      <Header title="Watering" sub={dueCount ? `${dueCount} plants need water` : "All watered 🌿"} />
      {Object.entries(groups).map(([g, ps]) => (
        <section key={g}>
          <h3 style={groupTitle}>{g}</h3>
          {ps.map((p) => (
            <div key={p.id} style={row}>
              <div style={avatar}>🪴</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: dueColor(dueIn(p)) }}>{dueLabel(dueIn(p))} · {amount(p.ml)}</div>
              </div>
              {dueIn(p) <= 0 && <button onClick={() => snooze(p.id)} style={ghostBtn}>Later</button>}
              <button onClick={() => water(p.id)} style={dueIn(p) <= 0 ? primaryBtn : ghostBtn}>💧</button>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

/* ---------- Watering B: week strip ---------- */
function WeekStrip({ plants, water, amount }: Ctx) {
  const [day, setDay] = useState(0);
  const days = Array.from({ length: 7 }, (_, i) => i);
  const on = (d: number) => plants.filter((p) => (d === 0 ? dueIn(p) <= 0 : dueIn(p) === d));
  const names = ["Today", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
  return (
    <>
      <Header title="This week" sub="Tap a day" />
      <div style={{ display: "flex", gap: 6, padding: "0 16px 12px" }}>
        {days.map((d) => (
          <button key={d} onClick={() => setDay(d)} style={{
            flex: 1, padding: "8px 0", borderRadius: 12, border: "none",
            background: day === d ? "#1e8449" : "#fff", color: day === d ? "#fff" : "#333", cursor: "pointer",
          }}>
            <div style={{ fontSize: 11 }}>{names[d]}</div>
            <div style={{ fontSize: 16 }}>{"💧".repeat(Math.min(on(d).length, 3)) || "·"}</div>
          </button>
        ))}
      </div>
      {on(day).length === 0 && <p style={{ textAlign: "center", color: "#888" }}>Nothing to water</p>}
      {on(day).map((p) => (
        <div key={p.id} style={row}>
          <div style={avatar}>🪴</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{p.name}</div>
            <div style={{ fontSize: 13, color: "#777" }}>{p.room} · {amount(p.ml)}</div>
          </div>
          {day === 0 && <button onClick={() => water(p.id)} style={primaryBtn}>Watered</button>}
        </div>
      ))}
    </>
  );
}

/* ---------- Watering C: one plant at a time ---------- */
function OneAtATime({ plants, water, snooze, amount }: Ctx) {
  const queue = [...plants].filter((p) => dueIn(p) <= 0).sort((a, b) => dueIn(a) - dueIn(b));
  const p = queue[0];
  if (!p) return (<><Header title="Watering" sub="Round done" /><p style={{ textAlign: "center", fontSize: 64 }}>🌿</p>
    <p style={{ textAlign: "center", color: "#666" }}>Nothing left to water today.</p></>);
  return (
    <>
      <Header title="Watering round" sub={`${queue.length} left`} />
      <div style={{ margin: 16, background: "#fff", borderRadius: 24, padding: 24, textAlign: "center", boxShadow: "0 4px 16px #0001" }}>
        <div style={{ fontSize: 96 }}>🪴</div>
        <h2 style={{ margin: "8px 0 4px" }}>{p.name}</h2>
        <div style={{ color: "#777" }}>{p.room}</div>
        <div style={{ fontSize: 32, margin: "16px 0", color: "#2874a6" }}>{amount(p.ml)}</div>
        <div style={{ color: dueColor(dueIn(p)) }}>{dueLabel(dueIn(p))}</div>
      </div>
      <div style={{ display: "flex", gap: 12, padding: "0 16px" }}>
        <button onClick={() => snooze(p.id)} style={{ ...ghostBtn, flex: 1, padding: 16 }}>Skip for now</button>
        <button onClick={() => water(p.id)} style={{ ...primaryBtn, flex: 2, padding: 16, fontSize: 18 }}>💧 Watered</button>
      </div>
    </>
  );
}

/* ---------- Settings A: grouped list ---------- */
function SettingsGrouped({ settings: s, set }: { settings: Settings; set: (f: (s: Settings) => Settings) => void }) {
  const up = <K extends keyof Settings>(k: K, v: Settings[K]) => set((s) => ({ ...s, [k]: v }));
  return (
    <>
      <Header title="Settings" />
      <h3 style={groupTitle}>Reminders</h3>
      <div style={card}>
        <Line label="Notifications"><input type="checkbox" checked={s.notify} onChange={(e) => up("notify", e.target.checked)} /></Line>
        <Line label="Daily reminder at"><input type="time" value={s.reminderTime} onChange={(e) => up("reminderTime", e.target.value)} /></Line>
        <Line label="“Later” snoozes for">
          <select value={s.snoozeHours} onChange={(e) => up("snoozeHours", +e.target.value)}>
            {[1, 2, 4, 8, 24].map((h) => <option key={h} value={h}>{h} h</option>)}
          </select>
        </Line>
      </div>
      <h3 style={groupTitle}>Watering</h3>
      <div style={card}>
        <Line label="Units">
          <Segmented value={s.units} options={["ml", "oz"]} onChange={(v) => up("units", v as Settings["units"])} />
        </Line>
        <Line label="Group list by">
          <Segmented value={s.groupBy} options={["due", "room"]} onChange={(v) => up("groupBy", v as Settings["groupBy"])} />
        </Line>
        <Line label="Skip outdoor plants when it rains"><input type="checkbox" checked={s.skipWhenRainy} onChange={(e) => up("skipWhenRainy", e.target.checked)} /></Line>
      </div>
    </>
  );
}

/* ---------- Settings B: per-plant schedule table ---------- */
function SettingsTable({ plants, setPlants, settings, set }: {
  plants: Plant[]; setPlants: (f: (p: Plant[]) => Plant[]) => void; settings: Settings; set: (f: (s: Settings) => Settings) => void;
}) {
  const edit = (id: number, k: "everyDays" | "ml", v: number) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, [k]: v } : p)));
  return (
    <>
      <Header title="Schedules" sub="Per plant" />
      <div style={{ ...card, padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr style={{ color: "#888", textAlign: "left" }}><th style={td}>Plant</th><th style={td}>Every</th><th style={td}>Amount ({settings.units})</th></tr></thead>
          <tbody>
            {plants.map((p) => (
              <tr key={p.id} style={{ borderTop: "1px solid #eee" }}>
                <td style={td}>{p.name}<div style={{ fontSize: 11, color: "#999" }}>{p.room}</div></td>
                <td style={td}><input type="number" min={1} value={p.everyDays} onChange={(e) => edit(p.id, "everyDays", +e.target.value)} style={{ width: 44 }} /> d</td>
                <td style={td}><input type="number" step={50} value={p.ml} onChange={(e) => edit(p.id, "ml", +e.target.value)} style={{ width: 60 }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={card}>
        <Line label="Daily reminder"><input type="time" value={settings.reminderTime} onChange={(e) => set((s) => ({ ...s, reminderTime: e.target.value }))} /></Line>
        <Line label="Units"><Segmented value={settings.units} options={["ml", "oz"]} onChange={(v) => set((s) => ({ ...s, units: v as Settings["units"] }))} /></Line>
      </div>
    </>
  );
}

/* ---------- bits ---------- */
function Header({ title, sub }: { title: string; sub?: string }) {
  return (
    <div style={{ padding: "24px 16px 12px" }}>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{title}</div>
      {sub && <div style={{ color: "#666" }}>{sub}</div>}
    </div>
  );
}
function Line({ label, children }: { label: string; children: ReactNode }) {
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f0f0f0" }}><span>{label}</span>{children}</div>;
}
function Segmented({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "flex", background: "#eee", borderRadius: 8, padding: 2 }}>
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)} style={{ border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", background: value === o ? "#fff" : "transparent" }}>{o}</button>
      ))}
    </div>
  );
}

const phone: CSSProperties = { maxWidth: 390, margin: "0 auto", background: "#f7f9f7", minHeight: 640, borderRadius: 0 };
const row: CSSProperties = { display: "flex", alignItems: "center", gap: 12, background: "#fff", margin: "0 16px 8px", padding: 12, borderRadius: 14 };
const avatar: CSSProperties = { width: 40, height: 40, borderRadius: 20, background: "#e8f5e9", display: "grid", placeItems: "center", fontSize: 22 };
const groupTitle: CSSProperties = { fontSize: 13, textTransform: "uppercase", color: "#888", margin: "16px 16px 8px", letterSpacing: 0.5 };
const card: CSSProperties = { background: "#fff", margin: "0 16px 12px", padding: "0 16px", borderRadius: 14 };
const td: CSSProperties = { padding: "10px 12px" };
const primaryBtn: CSSProperties = { background: "#2874a6", color: "#fff", border: "none", borderRadius: 10, padding: "8px 12px", cursor: "pointer" };
const ghostBtn: CSSProperties = { background: "#fff", color: "#2e4053", border: "1px solid #ccd", borderRadius: 10, padding: "8px 12px", cursor: "pointer" };
const statePanel: CSSProperties = { maxWidth: 390, margin: "16px auto", fontSize: 11, background: "#fff", padding: 12, borderRadius: 8, color: "#555", whiteSpace: "pre-wrap" };
const bar: CSSProperties = { position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 4, background: "#fff", padding: 6, borderRadius: 999, boxShadow: "0 4px 20px #0003", flexWrap: "wrap", justifyContent: "center", maxWidth: "95vw" };
const pill = (on: boolean, c: string): CSSProperties => ({ border: "none", borderRadius: 999, padding: "6px 12px", cursor: "pointer", fontSize: 13, background: on ? c : "transparent", color: on ? "#fff" : "#333", textTransform: "capitalize" });
