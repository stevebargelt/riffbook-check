// PROTOTYPE — throwaway. Question: "What should the settings screen look like?"
// Plan: three structurally different variants of the settings screen, switchable via `?variant=A|B|C`
// and the floating bar at the bottom (or ← / → keys).
//
// Assumptions, open to the owner's correction:
// - This is a houseplant care app (the interviewer's guess; not yet confirmed).
// - The app's main screen is "what needs water today", so settings exist mostly to shape that list
//   and its reminder: when you're reminded, how far ahead "today" looks, winter slowdown, away mode.
// - Nothing persists: settings live in memory and are shared across variants, so flipping variants
//   keeps your choices. Plant data is a fixed stub, as of 10 Dec 2026 (winter).

import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

// ---------- Shared state + stub data ----------

type Settings = {
  reminderTime: string;
  reminderDays: boolean[]; // Sun..Sat
  notifyBy: "push" | "email" | "none";
  lookaheadDays: number; // 0 = due today only
  winterSlowdown: boolean;
  units: "ml" | "oz";
  away: boolean;
  awayUntil: string;
};

const DEFAULTS: Settings = {
  reminderTime: "08:00",
  reminderDays: [true, true, true, true, true, true, true],
  notifyBy: "push",
  lookaheadDays: 0,
  winterSlowdown: true,
  units: "ml",
  away: false,
  awayUntil: "2026-12-20",
};

const PLANTS = [
  { name: "Monstera", room: "Living room", every: 7, last: 9, ml: 500 },
  { name: "Fiddle-leaf fig", room: "Living room", every: 10, last: 14, ml: 750 },
  { name: "Pothos", room: "Kitchen", every: 7, last: 8, ml: 250 },
  { name: "Snake plant", room: "Bedroom", every: 21, last: 19, ml: 300 },
  { name: "Calathea", room: "Bathroom", every: 5, last: 6, ml: 200 },
  { name: "String of pearls", room: "Office", every: 14, last: 20, ml: 100 },
];

const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function todayList(s: Settings) {
  const factor = s.winterSlowdown ? 1.5 : 1;
  return PLANTS.map((p) => ({ ...p, dueIn: Math.round(p.every * factor) - p.last }))
    .filter((p) => p.dueIn <= s.lookaheadDays)
    .sort((a, b) => a.dueIn - b.dueIn);
}

function volume(ml: number, units: Settings["units"]) {
  return units === "ml" ? `${ml} ml` : `${(ml / 29.57).toFixed(1)} oz`;
}

function time12(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

function dueLabel(dueIn: number) {
  if (dueIn < 0) return `${-dueIn} day${dueIn === -1 ? "" : "s"} overdue`;
  if (dueIn === 0) return "due today";
  return `due in ${dueIn} day${dueIn === 1 ? "" : "s"}`;
}

function daysSummary(days: boolean[]) {
  const n = days.filter(Boolean).length;
  if (n === 7) return "every day";
  if (n === 0) return "never";
  if (n === 5 && days.slice(1, 6).every(Boolean)) return "weekdays";
  if (n === 2 && days[0] && days[6]) return "weekends";
  return days.map((d, i) => (d ? DAY_NAMES[i] : null)).filter(Boolean).join(", ");
}

type Props = { s: Settings; set: (patch: Partial<Settings>) => void };

const green = "#2f7d4f";
const ink = "#1d2a22";
const muted = "#6b7a70";
const line = "#e3e8e4";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      style={{
        width: 44, height: 26, borderRadius: 13, border: "none", padding: 2, cursor: "pointer",
        background: on ? green : "#cfd6d1", transition: "background .15s",
      }}
    >
      <span style={{
        display: "block", width: 22, height: 22, borderRadius: 11, background: "white",
        transform: `translateX(${on ? 18 : 0}px)`, transition: "transform .15s",
      }} />
    </button>
  );
}

function DayChips({ s, set, size = 30 }: Props & { size?: number }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {DAY_LETTERS.map((d, i) => (
        <button
          key={i}
          aria-label={DAY_NAMES[i]}
          onClick={() => set({ reminderDays: s.reminderDays.map((v, j) => (j === i ? !v : v)) })}
          style={{
            width: size, height: size, borderRadius: size / 2, cursor: "pointer", fontSize: 12, fontWeight: 600,
            border: `1px solid ${s.reminderDays[i] ? green : line}`,
            background: s.reminderDays[i] ? green : "white", color: s.reminderDays[i] ? "white" : muted,
          }}
        >
          {d}
        </button>
      ))}
    </div>
  );
}

// ---------- Variant A: classic grouped list ----------
// Familiar phone-settings structure: sections of label/control rows. Nothing explains its effect.

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderTop: `1px solid ${line}` }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, color: ink }}>{label}</div>
        {hint && <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.6, color: muted, margin: "0 16px 6px" }}>{title}</h2>
      <div style={{ background: "white", borderRadius: 12, overflow: "hidden", marginTop: -1 }}>{children}</div>
    </section>
  );
}

function VariantA({ s, set }: Props) {
  return (
    <div style={{ background: "#f2f4f2", minHeight: "100vh" }}>
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "20px 12px 120px" }}>
        <h1 style={{ fontSize: 28, margin: "8px 16px 20px", color: ink }}>Settings</h1>

        <Section title="Reminders">
          <Row label="Remind me at">
            <input type="time" value={s.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} />
          </Row>
          <Row label="On">
            <DayChips s={s} set={set} size={26} />
          </Row>
          <Row label="Notify by">
            <select value={s.notifyBy} onChange={(e) => set({ notifyBy: e.target.value as Settings["notifyBy"] })}>
              <option value="push">Push</option>
              <option value="email">Email</option>
              <option value="none">Don't notify</option>
            </select>
          </Row>
        </Section>

        <Section title="Today list">
          <Row label="Include plants due" hint="How far ahead the Today list looks">
            <select value={s.lookaheadDays} onChange={(e) => set({ lookaheadDays: Number(e.target.value) })}>
              <option value={0}>Today only</option>
              <option value={1}>Within 1 day</option>
              <option value={2}>Within 2 days</option>
              <option value={3}>Within 3 days</option>
            </select>
          </Row>
          <Row label="Winter slowdown" hint="Water less often Nov–Feb">
            <Switch on={s.winterSlowdown} onChange={(v) => set({ winterSlowdown: v })} label="Winter slowdown" />
          </Row>
          <Row label="Units">
            <select value={s.units} onChange={(e) => set({ units: e.target.value as Settings["units"] })}>
              <option value="ml">Millilitres</option>
              <option value="oz">Fluid ounces</option>
            </select>
          </Row>
        </Section>

        <Section title="Away">
          <Row label="Away mode" hint="Pause reminders while you're gone">
            <Switch on={s.away} onChange={(v) => set({ away: v })} label="Away mode" />
          </Row>
          {s.away && (
            <Row label="Back on">
              <input type="date" value={s.awayUntil} onChange={(e) => set({ awayUntil: e.target.value })} />
            </Row>
          )}
        </Section>

        <Section title="Account">
          <Row label="Signed in as" hint="you@example.com"><span style={{ color: muted }}>›</span></Row>
          <Row label="Export plant data"><span style={{ color: muted }}>›</span></Row>
        </Section>
      </div>
    </div>
  );
}

// ---------- Variant B: live preview ----------
// Settings on the left, a phone on the right that shows the result: tomorrow's notification and
// the Today list. Every control is judged by what it does to "what needs water today".

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: ink, marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}

function Seg({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "inline-flex", border: `1px solid ${line}`, borderRadius: 8, overflow: "hidden" }}>
      {options.map(([v, l]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          style={{
            padding: "6px 12px", border: "none", cursor: "pointer", fontSize: 13,
            background: value === v ? ink : "white", color: value === v ? "white" : ink,
          }}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function VariantB({ s, set }: Props) {
  const list = todayList(s);
  const notifyOff = s.away || s.notifyBy === "none" || s.reminderDays.every((d) => !d);

  return (
    <div style={{ minHeight: "100vh", background: "#fbfaf6", display: "flex", gap: 48, justifyContent: "center", padding: "40px 24px 120px", flexWrap: "wrap" }}>
      <div style={{ width: 340 }}>
        <h1 style={{ fontSize: 26, margin: "0 0 4px", color: ink }}>Tune your Today list</h1>
        <p style={{ color: muted, marginTop: 0, marginBottom: 28, fontSize: 14 }}>Changes show on the right as you make them.</p>

        <Field label="Show plants that are due">
          <input type="range" min={0} max={3} value={s.lookaheadDays} onChange={(e) => set({ lookaheadDays: Number(e.target.value) })} style={{ width: "100%" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: muted }}>
            <span>today</span><span>+1 day</span><span>+2 days</span><span>+3 days</span>
          </div>
        </Field>
        <Field label="Winter slowdown">
          <Seg value={s.winterSlowdown ? "on" : "off"} options={[["on", "On"], ["off", "Off"]]} onChange={(v) => set({ winterSlowdown: v === "on" })} />
        </Field>
        <Field label="Morning reminder">
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <input type="time" value={s.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} />
            <Seg value={s.notifyBy} options={[["push", "Push"], ["email", "Email"], ["none", "Off"]]} onChange={(v) => set({ notifyBy: v as Settings["notifyBy"] })} />
          </div>
          <div style={{ marginTop: 10 }}><DayChips s={s} set={set} /></div>
        </Field>
        <Field label="Units">
          <Seg value={s.units} options={[["ml", "ml"], ["oz", "oz"]]} onChange={(v) => set({ units: v as Settings["units"] })} />
        </Field>
        <Field label="I'm away">
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Switch on={s.away} onChange={(v) => set({ away: v })} label="Away" />
            {s.away && <>until <input type="date" value={s.awayUntil} onChange={(e) => set({ awayUntil: e.target.value })} /></>}
          </div>
        </Field>
      </div>

      {/* Phone preview */}
      <div style={{ width: 300, height: 600, borderRadius: 40, border: "10px solid #1d1d1d", background: "#eef3ee", overflow: "hidden", position: "sticky", top: 40 }}>
        <div style={{ padding: "18px 14px" }}>
          <div style={{ fontSize: 11, color: muted, textAlign: "center", marginBottom: 10 }}>Tomorrow, {time12(s.reminderTime)}</div>
          {notifyOff ? (
            <div style={{ background: "rgba(255,255,255,.6)", borderRadius: 14, padding: 12, fontSize: 12, color: muted, textAlign: "center" }}>
              {s.away ? `Reminders paused until ${s.awayUntil}` : "No reminder will be sent"}
            </div>
          ) : (
            <div style={{ background: "white", borderRadius: 14, padding: 12, boxShadow: "0 2px 8px rgba(0,0,0,.08)" }}>
              <div style={{ fontSize: 11, color: muted }}>🌱 PLANT CARE · {s.notifyBy === "email" ? "email" : "now"}</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>
                {list.length === 0 ? "Nothing to water today" : `${list.length} plant${list.length === 1 ? "" : "s"} need water`}
              </div>
              {list.length > 0 && <div style={{ fontSize: 12, color: muted }}>{list.map((p) => p.name).join(", ")}</div>}
            </div>
          )}
          <h3 style={{ margin: "22px 4px 8px", fontSize: 18, color: ink }}>Today</h3>
          {list.length === 0 && <div style={{ color: muted, fontSize: 13, padding: 4 }}>All watered. 🎉</div>}
          {list.map((p) => (
            <div key={p.name} style={{ background: "white", borderRadius: 10, padding: "10px 12px", marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: p.dueIn < 0 ? "#b5532d" : muted }}>{p.room} · {dueLabel(p.dueIn)}</div>
              </div>
              <div style={{ fontSize: 12, color: green, alignSelf: "center" }}>{volume(p.ml, s.units)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Variant C: one sentence ----------
// No list of settings at all: the whole configuration reads as a sentence with blanks to fill.
// Rarely-touched things (units, account) are tucked under "More".

function VariantC({ s, set }: Props) {
  const [more, setMore] = useState(false);
  const [editDays, setEditDays] = useState(false);
  const list = todayList(s);
  const blank: CSSProperties = {
    font: "inherit", color: green, background: "transparent", border: "none",
    borderBottom: `2px dashed ${green}`, padding: "0 2px", cursor: "pointer",
  };
  return (
    <div style={{ minHeight: "100vh", background: "#f6f1e7", padding: "64px 24px 140px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto", fontFamily: "Georgia, serif", color: ink }}>
        <div style={{ fontFamily: "system-ui", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: muted, marginBottom: 20 }}>How you look after your plants</div>
        <p style={{ fontSize: 26, lineHeight: 1.7, margin: 0 }}>
          {s.away ? (
            <>
              I'm <button style={blank} onClick={() => set({ away: false })}>away</button> until{" "}
              <input type="date" value={s.awayUntil} onChange={(e) => set({ awayUntil: e.target.value })} style={{ ...blank, width: 190 }} />
              , so don't remind me.{" "}
            </>
          ) : (
            <>
              Remind me by{" "}
              <select value={s.notifyBy} onChange={(e) => set({ notifyBy: e.target.value as Settings["notifyBy"] })} style={blank}>
                <option value="push">notification</option>
                <option value="email">email</option>
                <option value="none">nothing (no reminders)</option>
              </select>{" "}
              at <input type="time" value={s.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} style={{ ...blank, width: 150 }} />{" "}
              <button style={blank} onClick={() => setEditDays(!editDays)}>{daysSummary(s.reminderDays)}</button>
              {editDays && <span style={{ display: "inline-block", verticalAlign: "middle", margin: "0 6px" }}><DayChips s={s} set={set} size={28} /></span>}
              .{" "}
            </>
          )}
          Show me plants that are due{" "}
          <select value={s.lookaheadDays} onChange={(e) => set({ lookaheadDays: Number(e.target.value) })} style={blank}>
            <option value={0}>today</option>
            <option value={1}>by tomorrow</option>
            <option value={2}>within 2 days</option>
            <option value={3}>within 3 days</option>
          </select>
          , and{" "}
          <button style={blank} onClick={() => set({ winterSlowdown: !s.winterSlowdown })}>
            {s.winterSlowdown ? "water less in winter" : "keep the same schedule all year"}
          </button>
          .
        </p>

        <p style={{ fontFamily: "system-ui", fontSize: 15, color: muted, marginTop: 28 }}>
          That's <strong style={{ color: ink }}>{list.length} plant{list.length === 1 ? "" : "s"}</strong> today
          {list.length > 0 && <>: {list.map((p) => p.name).join(", ")}</>}.
          {!s.away && <> {" "}<button onClick={() => set({ away: true })} style={{ background: "none", border: "none", color: green, cursor: "pointer", font: "inherit", textDecoration: "underline" }}>Going away?</button></>}
        </p>

        <div style={{ fontFamily: "system-ui", marginTop: 48, borderTop: `1px solid #e0d8c8`, paddingTop: 16 }}>
          <button onClick={() => setMore(!more)} style={{ background: "none", border: "none", cursor: "pointer", color: muted, fontSize: 14, padding: 0 }}>
            {more ? "▾" : "▸"} More
          </button>
          {more && (
            <div style={{ marginTop: 12, fontSize: 14, display: "grid", gap: 10 }}>
              <label>Units{" "}
                <select value={s.units} onChange={(e) => set({ units: e.target.value as Settings["units"] })}>
                  <option value="ml">ml</option>
                  <option value="oz">oz</option>
                </select>
              </label>
              <div>Signed in as you@example.com</div>
              <div style={{ color: green, cursor: "pointer" }}>Export plant data</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Switcher (prototype chrome, not part of the design) ----------

const VARIANTS = [
  { key: "A", name: "Grouped list", C: VariantA },
  { key: "B", name: "Live preview", C: VariantB },
  { key: "C", name: "One sentence", C: VariantC },
];

function readVariant() {
  const v = new URLSearchParams(window.location.search).get("variant")?.toUpperCase();
  return VARIANTS.some((x) => x.key === v) ? (v as string) : "A";
}

export function App() {
  const [variant, setVariant] = useState(readVariant);
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [showState, setShowState] = useState(true);
  const set = (patch: Partial<Settings>) => setS((prev) => ({ ...prev, ...patch }));

  const idx = VARIANTS.findIndex((x) => x.key === variant);
  const go = (delta: number) => {
    const next = VARIANTS[(idx + delta + VARIANTS.length) % VARIANTS.length].key;
    const url = new URL(window.location.href);
    url.searchParams.set("variant", next);
    window.history.replaceState(null, "", url);
    setVariant(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable]"))) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const Current = VARIANTS[idx].C;
  const list = todayList(s);

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <Current s={s} set={set} />

      {showState && (
        <pre style={{
          position: "fixed", right: 12, bottom: 70, margin: 0, padding: 10, fontSize: 11, lineHeight: 1.4,
          background: "rgba(20,20,20,.88)", color: "#c8f7d4", borderRadius: 8, maxWidth: 280, zIndex: 9998,
        }}>
          {JSON.stringify({ variant, ...s, todayList: list.map((p) => `${p.name} (${dueLabel(p.dueIn)})`) }, null, 2)}
        </pre>
      )}

      <div style={{
        position: "fixed", left: "50%", bottom: 16, transform: "translateX(-50%)", zIndex: 9999,
        display: "flex", alignItems: "center", gap: 4, background: "#111", color: "white",
        borderRadius: 999, padding: 4, boxShadow: "0 6px 20px rgba(0,0,0,.35)", fontSize: 13,
      }}>
        <button onClick={() => go(-1)} aria-label="Previous variant" style={pill}>←</button>
        <span style={{ padding: "0 10px", minWidth: 150, textAlign: "center" }}>
          <strong>{variant}</strong> ({VARIANTS[idx].name})
        </span>
        <button onClick={() => go(1)} aria-label="Next variant" style={pill}>→</button>
        <button onClick={() => setShowState(!showState)} style={{ ...pill, width: "auto", padding: "0 10px", fontSize: 11 }}>
          {showState ? "hide state" : "state"}
        </button>
      </div>
    </div>
  );
}

const pill: CSSProperties = {
  width: 32, height: 32, borderRadius: 16, border: "none", background: "#2a2a2a", color: "white", cursor: "pointer", fontSize: 15,
};
