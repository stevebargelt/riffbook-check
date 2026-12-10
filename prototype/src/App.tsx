// PROTOTYPE — throwaway. Settings screen for the plant-watering app.
// Assumption: phone-first (owner hasn't confirmed phone vs desktop yet).
// Three radically different variants, switch with ?variant=a|b|c or the bottom bar.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

type Settings = {
  remindersOn: boolean;
  reminderTime: string;
  quietStart: string;
  quietEnd: string;
  skipAfterRain: boolean;
  units: "ml" | "oz";
  defaultInterval: number; // days
  sound: boolean;
};

const initial: Settings = {
  remindersOn: true,
  reminderTime: "08:00",
  quietStart: "21:00",
  quietEnd: "07:00",
  skipAfterRain: true,
  units: "ml",
  defaultInterval: 3,
  sound: false,
};

type Props = { s: Settings; set: (p: Partial<Settings>) => void };

const VARIANTS: { key: string; name: string; C: (p: Props) => ReactNode }[] = [
  { key: "a", name: "Grouped list", C: GroupedList },
  { key: "b", name: "Big cards", C: BigCards },
  { key: "c", name: "Sentences", C: Sentences },
];

export function App() {
  const [variant, setVariant] = useState(
    () => new URLSearchParams(location.search).get("variant") ?? "a",
  );
  const [s, setS] = useState<Settings>(initial);
  const set = (p: Partial<Settings>) => setS((prev) => ({ ...prev, ...p }));

  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("variant", variant);
    history.replaceState(null, "", url);
  }, [variant]);

  const V = VARIANTS.find((v) => v.key === variant) ?? VARIANTS[0];

  return (
    <div style={{ minHeight: "100vh", background: "#e8ece9", fontFamily: "system-ui, sans-serif", paddingBottom: 90 }}>
      <div style={{ display: "flex", gap: 24, justifyContent: "center", alignItems: "flex-start", padding: 24, flexWrap: "wrap" }}>
        <div style={phone}>
          <V.C s={s} set={set} />
        </div>
        <pre style={statePanel}>
          {"PROTOTYPE state (in memory)\n\n" + JSON.stringify(s, null, 2)}
        </pre>
      </div>
      <div style={bar}>
        {VARIANTS.map((v) => (
          <button
            key={v.key}
            onClick={() => setVariant(v.key)}
            style={{ ...barBtn, ...(v.key === V.key ? barBtnOn : {}) }}
          >
            {v.key.toUpperCase()} · {v.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Variant A: classic grouped list ---------- */
function GroupedList({ s, set }: Props) {
  return (
    <div style={{ background: "#f2f2f7", minHeight: "100%", padding: "16px 0" }}>
      <h1 style={{ fontSize: 30, margin: "8px 16px 16px" }}>Settings</h1>
      <Group title="Reminders">
        <Row label="Watering reminders">
          <Toggle on={s.remindersOn} onChange={(v) => set({ remindersOn: v })} />
        </Row>
        <Row label="Remind me at">
          <input type="time" value={s.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} style={timeInput} />
        </Row>
        <Row label="Quiet hours">
          <span>
            <input type="time" value={s.quietStart} onChange={(e) => set({ quietStart: e.target.value })} style={timeInput} />
            {" – "}
            <input type="time" value={s.quietEnd} onChange={(e) => set({ quietEnd: e.target.value })} style={timeInput} />
          </span>
        </Row>
        <Row label="Sound">
          <Toggle on={s.sound} onChange={(v) => set({ sound: v })} />
        </Row>
      </Group>
      <Group title="Garden">
        <Row label="Skip after rain">
          <Toggle on={s.skipAfterRain} onChange={(v) => set({ skipAfterRain: v })} />
        </Row>
        <Row label="Default interval">
          <Stepper value={s.defaultInterval} onChange={(v) => set({ defaultInterval: v })} suffix="d" />
        </Row>
        <Row label="Units">
          <Segmented value={s.units} options={["ml", "oz"]} onChange={(v) => set({ units: v as Settings["units"] })} />
        </Row>
      </Group>
    </div>
  );
}

/* ---------- Variant B: big thumb-friendly cards ---------- */
function BigCards({ s, set }: Props) {
  return (
    <div style={{ background: "#0f3d2e", minHeight: "100%", padding: 16, color: "white" }}>
      <h1 style={{ fontSize: 28, margin: "8px 4px 16px" }}>🌱 Settings</h1>
      <button
        onClick={() => set({ remindersOn: !s.remindersOn })}
        style={{
          ...card,
          width: "100%",
          border: "none",
          textAlign: "left",
          background: s.remindersOn ? "#1e88e5" : "#37474f",
          color: "white",
          cursor: "pointer",
        }}
      >
        <div style={{ fontSize: 14, opacity: 0.8 }}>Reminders</div>
        <div style={{ fontSize: 34, fontWeight: 700 }}>{s.remindersOn ? "ON" : "OFF"}</div>
        <div style={{ fontSize: 14, opacity: 0.8 }}>Tap to {s.remindersOn ? "pause" : "turn on"}</div>
      </button>
      <div style={{ ...card, background: "#1b5e45" }}>
        <div style={{ fontSize: 14, opacity: 0.8 }}>Daily nudge</div>
        <input
          type="time"
          value={s.reminderTime}
          onChange={(e) => set({ reminderTime: e.target.value })}
          style={{ fontSize: 40, fontWeight: 700, background: "transparent", color: "white", border: "none", width: "100%" }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <BigTile label="Skip after rain" on={s.skipAfterRain} onClick={() => set({ skipAfterRain: !s.skipAfterRain })} icon="🌧️" />
        <BigTile label="Sound" on={s.sound} onClick={() => set({ sound: !s.sound })} icon="🔔" />
        <BigTile label={`Units: ${s.units}`} on onClick={() => set({ units: s.units === "ml" ? "oz" : "ml" })} icon="💧" />
        <div style={{ ...card, background: "#1b5e45", margin: 0, textAlign: "center" }}>
          <div style={{ fontSize: 13, opacity: 0.8 }}>Water every</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <BigRound onClick={() => set({ defaultInterval: Math.max(1, s.defaultInterval - 1) })}>−</BigRound>
            <span style={{ fontSize: 28, fontWeight: 700 }}>{s.defaultInterval}</span>
            <BigRound onClick={() => set({ defaultInterval: s.defaultInterval + 1 })}>+</BigRound>
          </div>
          <div style={{ fontSize: 13, opacity: 0.8 }}>days</div>
        </div>
      </div>
      <div style={{ ...card, background: "#1b5e45", marginTop: 12, fontSize: 14 }}>
        Quiet {s.quietStart}–{s.quietEnd}{" "}
        <span style={{ opacity: 0.6 }}>(tap list variant to edit)</span>
      </div>
    </div>
  );
}

/* ---------- Variant C: settings as plain sentences ---------- */
function Sentences({ s, set }: Props) {
  const chip: CSSProperties = {
    display: "inline-block",
    padding: "2px 10px",
    margin: "2px",
    borderRadius: 8,
    background: "#fff3c4",
    border: "1px solid #e0c060",
    fontWeight: 600,
    cursor: "pointer",
    font: "inherit",
  };
  return (
    <div style={{ background: "#fffdf6", minHeight: "100%", padding: 24, fontSize: 22, lineHeight: 1.8, color: "#3b3320", fontFamily: "Georgia, serif" }}>
      <h1 style={{ fontSize: 26, margin: "0 0 16px" }}>How I garden</h1>
      <p>
        <button style={chip} onClick={() => set({ remindersOn: !s.remindersOn })}>
          {s.remindersOn ? "Remind me" : "Don't remind me"}
        </button>{" "}
        to water
        {s.remindersOn && (
          <>
            {" "}at{" "}
            <input type="time" value={s.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} style={{ ...chip, width: 120 }} />
            {" "}
            <button style={chip} onClick={() => set({ sound: !s.sound })}>
              {s.sound ? "with a sound" : "silently"}
            </button>
          </>
        )}
        .
      </p>
      <p>
        Most plants need water every{" "}
        <button style={chip} onClick={() => set({ defaultInterval: (s.defaultInterval % 14) + 1 })}>
          {s.defaultInterval} {s.defaultInterval === 1 ? "day" : "days"}
        </button>
        .
      </p>
      <p>
        <button style={chip} onClick={() => set({ skipAfterRain: !s.skipAfterRain })}>
          {s.skipAfterRain ? "Skip" : "Don't skip"}
        </button>{" "}
        outdoor plants after it rains.
      </p>
      <p>
        Measure water in{" "}
        <button style={chip} onClick={() => set({ units: s.units === "ml" ? "oz" : "ml" })}>
          {s.units === "ml" ? "millilitres" : "ounces"}
        </button>
        .
      </p>
      <p>
        Leave me alone from{" "}
        <input type="time" value={s.quietStart} onChange={(e) => set({ quietStart: e.target.value })} style={{ ...chip, width: 120 }} /> to{" "}
        <input type="time" value={s.quietEnd} onChange={(e) => set({ quietEnd: e.target.value })} style={{ ...chip, width: 120 }} />.
      </p>
    </div>
  );
}

/* ---------- little bits ---------- */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 13, color: "#6d6d72", textTransform: "uppercase", margin: "0 32px 6px" }}>{title}</div>
      <div style={{ background: "white", borderRadius: 12, margin: "0 16px", overflow: "hidden" }}>{children}</div>
    </div>
  );
}
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid #eee", minHeight: 28 }}>
      <span>{label}</span>
      {children}
    </div>
  );
}
function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      aria-pressed={on}
      style={{ width: 51, height: 31, borderRadius: 16, border: "none", background: on ? "#34c759" : "#ccc", position: "relative", cursor: "pointer" }}
    >
      <span style={{ position: "absolute", top: 2, left: on ? 22 : 2, width: 27, height: 27, borderRadius: "50%", background: "white", transition: "left .15s" }} />
    </button>
  );
}
function Stepper({ value, onChange, suffix }: { value: number; onChange: (v: number) => void; suffix: string }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button onClick={() => onChange(Math.max(1, value - 1))} style={smallBtn}>−</button>
      <span style={{ minWidth: 28, textAlign: "center" }}>{value}{suffix}</span>
      <button onClick={() => onChange(value + 1)} style={smallBtn}>+</button>
    </span>
  );
}
function Segmented({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <span style={{ display: "flex", background: "#e5e5ea", borderRadius: 8, padding: 2 }}>
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          style={{ border: "none", borderRadius: 6, padding: "4px 14px", background: o === value ? "white" : "transparent", cursor: "pointer" }}
        >
          {o}
        </button>
      ))}
    </span>
  );
}
function BigTile({ label, on, onClick, icon }: { label: string; on: boolean; onClick: () => void; icon: string }) {
  return (
    <button
      onClick={onClick}
      style={{ ...card, margin: 0, border: "none", color: "white", cursor: "pointer", background: on ? "#2e7d5b" : "#37474f", textAlign: "left" }}
    >
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 12, opacity: 0.7 }}>{on ? "on" : "off"}</div>
    </button>
  );
}
function BigRound({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} style={{ width: 40, height: 40, borderRadius: "50%", border: "none", fontSize: 22, cursor: "pointer" }}>
      {children}
    </button>
  );
}

const phone: CSSProperties = {
  width: 390,
  height: 760,
  overflowY: "auto",
  borderRadius: 36,
  border: "10px solid #111",
  background: "white",
  boxShadow: "0 10px 40px rgba(0,0,0,.2)",
};
const statePanel: CSSProperties = {
  background: "#1e1e1e",
  color: "#b5f5c5",
  padding: 16,
  borderRadius: 8,
  fontSize: 13,
  minWidth: 240,
  margin: 0,
};
const bar: CSSProperties = {
  position: "fixed",
  bottom: 16,
  left: "50%",
  transform: "translateX(-50%)",
  display: "flex",
  gap: 6,
  padding: 6,
  background: "rgba(20,20,20,.9)",
  borderRadius: 999,
  zIndex: 10,
};
const barBtn: CSSProperties = { border: "none", borderRadius: 999, padding: "8px 14px", background: "transparent", color: "white", cursor: "pointer", fontSize: 13 };
const barBtnOn: CSSProperties = { background: "white", color: "black" };
const card: CSSProperties = { borderRadius: 20, padding: 16, marginBottom: 12, display: "block" };
const timeInput: CSSProperties = { border: "none", background: "#f2f2f7", borderRadius: 6, padding: "4px 6px", font: "inherit" };
const smallBtn: CSSProperties = { width: 30, height: 30, borderRadius: 8, border: "1px solid #ddd", background: "white", cursor: "pointer" };
