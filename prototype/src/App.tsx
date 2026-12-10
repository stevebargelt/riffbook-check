// PROTOTYPE, throwaway. Two screens: Watering (one big blue "Water now" button) and Settings.
// Switch with the tabs at the top. All state is in memory; nothing is saved.
// (The earlier A/B/C watering variants are in this branch's git history.)
import { useState, type CSSProperties, type ReactNode } from "react";

type Settings = {
  remindersOn: boolean;
  reminderTime: string;
  units: "ml" | "oz";
  vacationMode: boolean;
  vacationUntil: string;
  wetSoilSnooze: number; // days to push back when soil is still wet
};

const DEFAULTS: Settings = {
  remindersOn: true,
  reminderTime: "08:00",
  units: "ml",
  vacationMode: false,
  vacationUntil: "",
  wetSoilSnooze: 1,
};

const BLUE = "#1e6fd9";

function WateringScreen() {
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <button
        style={{
          padding: "32px 64px", fontSize: 40, fontWeight: 700, color: "white", background: BLUE,
          border: "none", borderRadius: 24, boxShadow: `0 8px 24px ${BLUE}55`, cursor: "pointer",
        }}
      >
        Water now
      </button>
    </div>
  );
}

function Row({ label, hint, children, dim }: { label: string; hint?: string; children: ReactNode; dim?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", borderBottom: "1px solid #eee", opacity: dim ? 0.4 : 1 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 16 }}>{label}</div>
        {hint && <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      style={{ width: 50, height: 30, borderRadius: 15, border: "none", padding: 3, cursor: "pointer", background: on ? BLUE : "#ccc", transition: "background .2s" }}
    >
      <div style={{ width: 24, height: 24, borderRadius: 12, background: "white", transform: `translateX(${on ? 20 : 0}px)`, transition: "transform .2s" }} />
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginTop: 24 }}>
      <h2 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: 1, color: "#888", margin: "0 0 8px 16px" }}>{title}</h2>
      <div style={{ background: "white", borderRadius: 12, overflow: "hidden", border: "1px solid #eee" }}>{children}</div>
    </section>
  );
}

function SettingsScreen({ s, set }: { s: Settings; set: (patch: Partial<Settings>) => void }) {
  return (
    <div style={{ maxWidth: 520, width: "100%", margin: "0 auto", padding: "8px 16px 48px" }}>
      <h1 style={{ fontSize: 28, margin: "16px 0 0" }}>Settings</h1>

      <Section title="Reminders">
        <Row label="Watering reminders" hint="A notification when plants are due">
          <Toggle label="Watering reminders" on={s.remindersOn} onChange={(v) => set({ remindersOn: v })} />
        </Row>
        <Row label="Remind me at" dim={!s.remindersOn}>
          <input type="time" disabled={!s.remindersOn} value={s.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} style={input} />
        </Row>
      </Section>

      <Section title="Watering">
        <Row label="Units" hint="Used for water amounts">
          <div style={{ display: "flex", background: "#eee", borderRadius: 8, padding: 2 }}>
            {(["ml", "oz"] as const).map((u) => (
              <button
                key={u}
                onClick={() => set({ units: u })}
                style={{ border: "none", borderRadius: 6, padding: "6px 14px", cursor: "pointer", background: s.units === u ? "white" : "transparent", fontWeight: s.units === u ? 600 : 400 }}
              >
                {u}
              </button>
            ))}
          </div>
        </Row>
        <Row label="When soil is still wet" hint="How far to push a plant back">
          <select value={s.wetSoilSnooze} onChange={(e) => set({ wetSoilSnooze: Number(e.target.value) })} style={input}>
            {[1, 2, 3, 5].map((d) => (
              <option key={d} value={d}>+{d} day{d === 1 ? "" : "s"}</option>
            ))}
          </select>
        </Row>
      </Section>

      <Section title="Away">
        <Row label="Vacation mode" hint="Pause reminders while you're away">
          <Toggle label="Vacation mode" on={s.vacationMode} onChange={(v) => set({ vacationMode: v })} />
        </Row>
        <Row label="Back on" dim={!s.vacationMode}>
          <input type="date" disabled={!s.vacationMode} value={s.vacationUntil} onChange={(e) => set({ vacationUntil: e.target.value })} style={input} />
        </Row>
      </Section>
    </div>
  );
}
const input: CSSProperties = { font: "inherit", padding: "6px 8px", borderRadius: 8, border: "1px solid #ccc", background: "white" };

export function App() {
  const [screen, setScreen] = useState<"watering" | "settings">("watering");
  const [settings, setSettings] = useState(DEFAULTS);
  const [showState, setShowState] = useState(false);
  const set = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  return (
    <main style={{ height: "100vh", display: "flex", flexDirection: "column", fontFamily: "system-ui", background: screen === "settings" ? "#f6f6f8" : "white", overflow: "auto" }}>
      <nav style={{ display: "flex", justifyContent: "center", gap: 4, padding: 12 }}>
        {(["watering", "settings"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setScreen(k)}
            style={{
              border: "none", borderRadius: 999, padding: "8px 18px", cursor: "pointer", fontSize: 15,
              background: screen === k ? BLUE : "transparent", color: screen === k ? "white" : "#555",
            }}
          >
            {k === "watering" ? "💧 Watering" : "⚙️ Settings"}
          </button>
        ))}
      </nav>

      {screen === "watering" ? <WateringScreen /> : <SettingsScreen s={settings} set={set} />}

      {/* Prototype-only: shows the in-memory settings so you can see what changed */}
      <button
        onClick={() => setShowState((v) => !v)}
        style={{ position: "fixed", right: 16, bottom: 16, background: "#111", color: "white", border: "none", borderRadius: 999, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}
      >
        {showState ? "Hide state" : "State"}
      </button>
      {showState && (
        <pre style={{ position: "fixed", right: 16, bottom: 56, background: "#111", color: "#9f9", fontSize: 12, padding: 12, borderRadius: 8, margin: 0 }}>
          {JSON.stringify(settings, null, 2)}
        </pre>
      )}
    </main>
  );
}
