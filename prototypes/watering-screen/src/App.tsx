// PROTOTYPE, throwaway. Question: what should the iPhone app's watering screen look like?
// Three structurally different variants of the one screen, switchable via `?variant=A|B|C`
// (or the floating bar / ← → keys). State is in memory only; a reload resets it.
// A plant is a name, an interval in days, and a stylized icon. The icon is guessed from the name
// ("monstera", "fern", ...) and can be overridden by tapping it (variants A and B).
import { useEffect, useState, type CSSProperties, type JSX } from "react";

type Kind = "monstera" | "fern" | "fig" | "pothos" | "snake" | "cactus" | "herb" | "succulent" | "generic";
type Plant = { id: number; name: string; everyDays: number; lastWatered: number; icon?: Kind };

const KINDS: Kind[] = ["monstera", "fern", "fig", "pothos", "snake", "cactus", "herb", "succulent", "generic"];
const GUESS: [RegExp, Kind][] = [
  [/monstera|swiss cheese/i, "monstera"],
  [/fern/i, "fern"],
  [/fig|ficus|rubber/i, "fig"],
  [/pothos|ivy|philodendron/i, "pothos"],
  [/snake|sansevieria|zz/i, "snake"],
  [/cact/i, "cactus"],
  [/basil|mint|herb|parsley|thyme/i, "herb"],
  [/succulent|aloe|jade|echeveria/i, "succulent"],
];
const kindOf = (p: Plant): Kind => p.icon ?? GUESS.find(([re]) => re.test(p.name))?.[1] ?? "generic";

// "Today" is day 0; lastWatered is a day offset (negative = in the past).
const START: Plant[] = [
  { id: 1, name: "Monstera", everyDays: 7, lastWatered: -9 },
  { id: 2, name: "Fiddle-leaf fig", everyDays: 7, lastWatered: -7 },
  { id: 3, name: "Golden pothos", everyDays: 5, lastWatered: -5 },
  { id: 7, name: "Boston fern", everyDays: 3, lastWatered: -3 },
  { id: 4, name: "Snake plant", everyDays: 14, lastWatered: -12 },
  { id: 5, name: "Basil", everyDays: 2, lastWatered: -1 },
  { id: 6, name: "Cactus", everyDays: 21, lastWatered: -3 },
  { id: 8, name: "Kitchen plant", everyDays: 4, lastWatered: -2 },
];

const dueIn = (p: Plant) => p.lastWatered + p.everyDays; // days from today; <0 overdue
const dueLabel = (d: number) =>
  d < 0 ? `${-d} day${d === -1 ? "" : "s"} overdue` : d === 0 ? "Due today" : d === 1 ? "Tomorrow" : `In ${d} days`;

type Props = { plants: Plant[]; water: (id: number) => void; undo: (id: number) => void; pick: (id: number) => void; waterAll: () => void };

const isDue = (p: Plant) => dueIn(p) <= 0 && p.lastWatered !== 0;

function WaterAllButton({ plants, waterAll, style }: { plants: Plant[]; waterAll: () => void; style?: CSSProperties }) {
  const n = plants.filter(isDue).length;
  return (
    <button
      onClick={waterAll}
      disabled={n === 0}
      style={{
        border: "none", borderRadius: 999, padding: "8px 14px", fontSize: 15, fontWeight: 700, cursor: n ? "pointer" : "default",
        background: n ? green : "#d6ddd8", color: n ? "#fff" : "#8a958e", ...style,
      }}
    >
      💧 Water all{n ? ` (${n})` : ""}
    </button>
  );
}

const ink = "#1c2a1f";
const green = "#2f7d4a";
const red = "#c2412d";
const blue = "#2b6cb0";

// Stylized flat icons, one per kind. The pot is shared; the foliage differs.
function PlantIcon({ kind, size }: { kind: Kind; size: number }) {
  const g = "#3f9a5c", d = "#2b7444", l = "#6cc08a";
  const leaves: Record<Kind, JSX.Element> = {
    monstera: (
      <g>
        <path d="M32 40 C14 38 10 20 22 12 C30 8 40 12 42 22 C44 32 40 40 32 40Z" fill={g} />
        <path d="M24 18 l6 4 M22 26 l7 2 M28 34 l3 -4 M36 18 l-4 5" stroke="#e7f2e9" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M32 40 L30 20" stroke={d} strokeWidth="1.5" />
      </g>
    ),
    fern: (
      <g>
        {[-50, -25, 0, 25, 50].map((r) => (
          <g key={r} transform={`rotate(${r} 32 42)`}>
            <path d="M32 42 L32 10" stroke={d} strokeWidth="1.5" />
            {[14, 20, 26, 32].map((y) => (
              <g key={y}>
                <ellipse cx="28.5" cy={y} rx="3.5" ry="1.6" fill={g} />
                <ellipse cx="35.5" cy={y} rx="3.5" ry="1.6" fill={g} />
              </g>
            ))}
          </g>
        ))}
      </g>
    ),
    fig: (
      <g>
        <path d="M32 42 L32 14" stroke="#7a5a3a" strokeWidth="2.5" />
        {[[24, 18, -30], [40, 16, 30], [22, 30, -40], [42, 28, 40], [32, 10, 0]].map(([x, y, r]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="7" ry="9" fill={y < 20 ? g : d} transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
    ),
    pothos: (
      <g>
        <path d="M20 42 C10 48 12 54 8 60 M44 42 C54 48 52 54 56 60" stroke={d} strokeWidth="1.5" fill="none" />
        {[[26, 30], [38, 30], [32, 21], [11, 52], [53, 52]].map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y + 7} C${x - 8} ${y} ${x - 4} ${y - 7} ${x} ${y - 4} C${x + 4} ${y - 7} ${x + 8} ${y} ${x} ${y + 7}Z`}
            fill={x === 32 || x === 11 ? l : g}
          />
        ))}
      </g>
    ),
    snake: (
      <g>
        {[[24, 14, -8], [40, 12, 8], [28, 20, -3], [36, 18, 4], [32, 6, 0]].map(([x, top, r]) => (
          <path key={`${x}-${top}`} d={`M${x - 3.5} 42 L${x} ${top} L${x + 3.5} 42Z`} fill={x === 32 ? d : g} stroke="#c9d86a" strokeWidth="1" transform={`rotate(${r} ${x} 42)`} />
        ))}
      </g>
    ),
    cactus: (
      <g>
        <rect x="27" y="12" width="10" height="30" rx="5" fill={g} />
        <path d="M27 30 H21 V20" stroke={g} strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M37 26 H43 V18" stroke={g} strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="32" cy="11" r="3" fill="#f06c8a" />
      </g>
    ),
    herb: (
      <g>
        <path d="M32 42 L32 14 M32 30 L24 22 M32 30 L40 22" stroke={d} strokeWidth="1.5" />
        {[[24, 22], [40, 22], [32, 13], [25, 33], [39, 33], [32, 25]].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="5" ry="6" fill={y < 20 ? l : g} />
        ))}
      </g>
    ),
    succulent: (
      <g>
        {[-70, -35, 0, 35, 70].map((r) => (
          <ellipse key={r} cx="32" cy="27" rx="5" ry="12" fill={r % 70 ? l : g} transform={`rotate(${r} 32 39)`} />
        ))}
        <ellipse cx="32" cy="33" rx="4" ry="7" fill={d} />
      </g>
    ),
    generic: (
      <g>
        <path d="M32 42 L32 16" stroke={d} strokeWidth="2" />
        <ellipse cx="24" cy="26" rx="9" ry="5" fill={g} transform="rotate(-30 24 26)" />
        <ellipse cx="40" cy="20" rx="9" ry="5" fill={l} transform="rotate(30 40 20)" />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {leaves[kind]}
      <path d="M18 40 H46 L42 60 H22Z" fill="#d9774b" />
      <rect x="16" y="38" width="32" height="6" rx="2" fill="#c4643a" />
    </svg>
  );
}

function Avatar({ p, size = 44, onClick }: { p: Plant; size?: number; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      title={onClick ? "Change icon" : undefined}
      style={{ width: size, height: size, borderRadius: size / 2, background: "#e7f2e9", display: "grid", placeItems: "center", flexShrink: 0, cursor: onClick ? "pointer" : undefined }}
    >
      <PlantIcon kind={kindOf(p)} size={size * 0.85} />
    </div>
  );
}

// ---------- A: grouped checklist ----------
function VariantA({ plants, water, undo, pick, waterAll }: Props) {
  const sorted = [...plants].sort((a, b) => dueIn(a) - dueIn(b));
  const groups: [string, Plant[]][] = [
    ["Needs water", sorted.filter((p) => dueIn(p) <= 0 || p.lastWatered === 0)],
    ["Coming up", sorted.filter((p) => dueIn(p) > 0 && p.lastWatered !== 0)],
  ];
  return (
    <div style={{ padding: "8px 16px 90px" }}>
      <div style={{ fontSize: 13, color: "#6b7770", fontWeight: 600 }}>FRIDAY, DEC 11</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "2px 0 14px" }}>
        <h1 style={{ margin: 0, fontSize: 32 }}>Water</h1>
        <WaterAllButton plants={plants} waterAll={waterAll} />
      </div>
      {groups.map(([title, list]) => (
        <section key={title} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#6b7770", margin: "0 4px 6px", textTransform: "uppercase" }}>{title}</div>
          <div style={{ background: "#fff", borderRadius: 12, overflow: "hidden" }}>
            {list.map((p, i) => {
              const done = p.lastWatered === 0;
              const d = dueIn(p);
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderTop: i ? "1px solid #eef0ee" : "none", opacity: done ? 0.5 : 1 }}>
                  <Avatar p={p} onClick={() => pick(p.id)} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, textDecoration: done ? "line-through" : "none" }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: done ? "#6b7770" : d < 0 ? red : d === 0 ? blue : "#6b7770" }}>
                      {done ? `Watered · next in ${p.everyDays} days` : `${dueLabel(d)} · every ${p.everyDays}d`}
                    </div>
                  </div>
                  <button
                    onClick={() => (done ? undo(p.id) : water(p.id))}
                    aria-label={done ? "Undo" : "Mark watered"}
                    style={{
                      width: 34, height: 34, borderRadius: 17, cursor: "pointer", fontSize: 16,
                      border: done ? "none" : `2px solid ${d <= 0 ? blue : "#c5cdc8"}`, background: done ? green : "transparent", color: "#fff",
                    }}
                  >
                    {done ? "✓" : ""}
                  </button>
                </div>
              );
            })}
            {list.length === 0 && <div style={{ padding: 14, color: "#6b7770" }}>Nothing here.</div>}
          </div>
        </section>
      ))}
    </div>
  );
}

// ---------- B: one plant at a time ----------
function VariantB({ plants, water, pick, waterAll }: Props) {
  const due = [...plants].filter((p) => dueIn(p) <= 0).sort((a, b) => dueIn(a) - dueIn(b));
  const [skipped, setSkipped] = useState<number[]>([]);
  const queue = due.filter((p) => !skipped.includes(p.id));
  const total = plants.filter((p) => dueIn(p) <= 0 || p.lastWatered === 0).length;
  const doneCount = plants.filter((p) => p.lastWatered === 0).length;
  const current = queue[0];
  const next = [...plants].filter((p) => dueIn(p) > 0 && p.lastWatered !== 0).sort((a, b) => dueIn(a) - dueIn(b))[0];

  return (
    <div style={{ padding: "8px 20px 90px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, fontSize: 17 }}>Today's round</span>
        <WaterAllButton plants={plants} waterAll={waterAll} style={{ fontSize: 13, padding: "6px 12px" }} />
      </div>
      <div style={{ fontSize: 14, color: "#6b7770", marginTop: 4 }}>{doneCount} of {total} watered</div>
      <div style={{ display: "flex", gap: 4, margin: "10px 0 24px" }}>
        {Array.from({ length: total }, (_, i) => (
          <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: i < doneCount ? green : "#d6ddd8" }} />
        ))}
      </div>

      {current ? (
        <>
          <div style={{ background: "#fff", borderRadius: 28, padding: "32px 20px", textAlign: "center", boxShadow: "0 8px 24px rgba(0,0,0,.08)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><Avatar p={current} size={150} onClick={() => pick(current.id)} /></div>
            <h2 style={{ margin: "20px 0 4px", fontSize: 28 }}>{current.name}</h2>
            <div style={{ color: dueIn(current) < 0 ? red : blue, fontWeight: 600 }}>{dueLabel(dueIn(current))}</div>
            <div style={{ color: "#6b7770", fontSize: 14, marginTop: 4 }}>Every {current.everyDays} days · last watered {-current.lastWatered} days ago</div>
          </div>
          <button
            onClick={() => water(current.id)}
            style={{ marginTop: 24, padding: 18, fontSize: 19, fontWeight: 700, borderRadius: 16, border: "none", background: blue, color: "#fff", cursor: "pointer" }}
          >
            💧 Watered
          </button>
          <button
            onClick={() => setSkipped([...skipped, current.id])}
            style={{ marginTop: 8, padding: 12, fontSize: 16, borderRadius: 16, border: "none", background: "transparent", color: "#6b7770", cursor: "pointer" }}
          >
            Skip for today
          </button>
          {queue.length > 1 && <div style={{ textAlign: "center", fontSize: 13, color: "#8a958e" }}>Then: {queue.slice(1).map((p) => p.name).join(", ")}</div>}
        </>
      ) : (
        <div style={{ textAlign: "center", marginTop: 60 }}>
          <div style={{ fontSize: 80 }}>🎉</div>
          <h2 style={{ margin: "10px 0 4px" }}>All done for today</h2>
          {skipped.length > 0 && <div style={{ color: "#6b7770" }}>Skipped {skipped.length}</div>}
          {next && <div style={{ color: "#6b7770", marginTop: 6 }}>Next up: {next.name}, {dueLabel(dueIn(next)).toLowerCase()}</div>}
          {skipped.length > 0 && (
            <button onClick={() => setSkipped([])} style={{ marginTop: 16, padding: "10px 16px", borderRadius: 12, border: `1px solid ${blue}`, background: "none", color: blue, cursor: "pointer" }}>
              Go back to skipped
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- C: shelf of thirst gauges ----------
function VariantC({ plants, water, undo, waterAll }: Props) {
  // Water level: 100% right after watering, draining to 0% on the due day.
  const level = (p: Plant) => Math.max(0, Math.min(1, dueIn(p) / p.everyDays));
  return (
    <div style={{ padding: "8px 16px 90px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "2px 0 4px" }}>
        <h1 style={{ margin: 0, fontSize: 30 }}>My plants</h1>
        <WaterAllButton plants={plants} waterAll={waterAll} />
      </div>
      <div style={{ color: "#6b7770", fontSize: 14, marginBottom: 16 }}>Tap a plant to water it. Tap again to undo.</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[...plants].sort((a, b) => dueIn(a) - dueIn(b)).map((p) => {
          const d = dueIn(p);
          const thirsty = d <= 0;
          return (
            <button
              key={p.id}
              onClick={() => (p.lastWatered === 0 ? undo(p.id) : water(p.id))}
              style={{
                position: "relative", height: 170, borderRadius: 22, overflow: "hidden", cursor: "pointer", padding: 0, textAlign: "left",
                border: thirsty ? `2px solid ${d < 0 ? red : blue}` : "2px solid transparent", background: "#f4efe6", fontFamily: "inherit", color: ink,
              }}
            >
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${level(p) * 100}%`, background: "linear-gradient(#9fd0f0, #5aa9de)", transition: "height .5s" }} />
              <div style={{ position: "relative", padding: 12, display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box" }}>
                <PlantIcon kind={kindOf(p)} size={64} />
                <div style={{ marginTop: "auto", fontWeight: 700 }}>{p.name}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: d < 0 ? red : d === 0 ? blue : "#3d4a42" }}>
                  {p.lastWatered === 0 ? "Just watered" : dueLabel(d)}
                </div>
              </div>
              {d < 0 && <div style={{ position: "absolute", top: 10, right: 10, background: red, color: "#fff", fontSize: 11, fontWeight: 700, borderRadius: 8, padding: "2px 6px" }}>THIRSTY</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const VARIANTS = [
  { key: "A", name: "Grouped checklist", C: VariantA },
  { key: "B", name: "One at a time", C: VariantB },
  { key: "C", name: "Thirst gauges", C: VariantC },
];

function Switcher({ current, set }: { current: number; set: (i: number) => void }) {
  const v = VARIANTS[current];
  const btn: CSSProperties = { background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", padding: "4px 10px" };
  return (
    <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", background: "#111", color: "#fff", borderRadius: 999, padding: "6px 8px", display: "flex", alignItems: "center", gap: 6, boxShadow: "0 6px 20px rgba(0,0,0,.35)", fontFamily: "ui-monospace, monospace", fontSize: 14, zIndex: 10 }}>
      <button style={btn} onClick={() => set((current + VARIANTS.length - 1) % VARIANTS.length)}>←</button>
      <span>{v.key} ({v.name})</span>
      <button style={btn} onClick={() => set((current + 1) % VARIANTS.length)}>→</button>
    </div>
  );
}

export function App() {
  const initial = Math.max(0, VARIANTS.findIndex((v) => v.key === new URLSearchParams(location.search).get("variant")));
  const [vi, setVi] = useState(initial);
  const [plants, setPlants] = useState(START);
  // Remember each plant's previous lastWatered so "undo" can restore it.
  const [prev, setPrev] = useState<Record<number, number>>({});
  const [picking, setPicking] = useState<number | null>(null);

  const setVariant = (i: number) => {
    setVi(i);
    const url = new URL(location.href);
    url.searchParams.set("variant", VARIANTS[i].key);
    history.replaceState(null, "", url);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") setVariant((vi + VARIANTS.length - 1) % VARIANTS.length);
      if (e.key === "ArrowRight") setVariant((vi + 1) % VARIANTS.length);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const water = (id: number) => {
    setPrev((m) => ({ ...m, [id]: plants.find((p) => p.id === id)!.lastWatered }));
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: 0 } : p)));
  };
  // Waters every plant due today or overdue; each can still be undone on its own.
  const waterAll = () => {
    const due = plants.filter(isDue);
    setPrev((m) => ({ ...m, ...Object.fromEntries(due.map((p) => [p.id, p.lastWatered])) }));
    setPlants((ps) => ps.map((p) => (due.some((x) => x.id === p.id) ? { ...p, lastWatered: 0 } : p)));
  };
  const undo = (id: number) => {
    if (prev[id] === undefined) return;
    setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, lastWatered: prev[id] } : p)));
  };
  const setIcon = (id: number, icon: Kind | undefined) => setPlants((ps) => ps.map((p) => (p.id === id ? { ...p, icon } : p)));
  const pickingPlant = plants.find((p) => p.id === picking);

  const V = VARIANTS[vi].C;
  return (
    <div style={{ minHeight: "100vh", background: "#dfe5e1", display: "flex", gap: 32, justifyContent: "center", alignItems: "flex-start", padding: "24px 16px 80px", boxSizing: "border-box", fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif", color: ink, flexWrap: "wrap" }}>
      {/* iPhone-sized frame */}
      <div style={{ width: 390, height: 780, background: "#f2f4f2", borderRadius: 48, border: "10px solid #111", overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", boxShadow: "0 20px 50px rgba(0,0,0,.25)" }}>
        <div style={{ height: 44, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 28px", fontSize: 15, fontWeight: 600, flexShrink: 0 }}>
          <span>8:00</span><span>●●● ▮</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          <V key={vi} plants={plants} water={water} undo={undo} pick={setPicking} waterAll={waterAll} />
        </div>
        {pickingPlant && (
          <div onClick={() => setPicking(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.3)", display: "flex", alignItems: "flex-end" }}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", borderRadius: "20px 20px 0 0", padding: "16px 16px 32px" }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Icon for {pickingPlant.name}</div>
              <div style={{ fontSize: 13, color: "#6b7770", marginBottom: 12 }}>
                {pickingPlant.icon ? "Picked by you" : `Guessed from the name: ${kindOf(pickingPlant)}`}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {KINDS.map((k) => (
                  <button
                    key={k}
                    onClick={() => { setIcon(pickingPlant.id, k); setPicking(null); }}
                    style={{ border: kindOf(pickingPlant) === k ? `2px solid ${blue}` : "2px solid #eee", borderRadius: 14, background: "#f6f8f6", padding: 6, cursor: "pointer", fontSize: 12, color: ink }}
                  >
                    <PlantIcon kind={k} size={52} />
                    <div>{k}</div>
                  </button>
                ))}
              </div>
              {pickingPlant.icon && (
                <button onClick={() => { setIcon(pickingPlant.id, undefined); setPicking(null); }} style={{ marginTop: 10, border: "none", background: "none", color: blue, cursor: "pointer" }}>
                  Go back to the guessed icon
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Surface the state */}
      <div style={{ width: 320, fontFamily: "ui-monospace, monospace", fontSize: 12, background: "#fff", borderRadius: 12, padding: 14 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>PROTOTYPE state (today = Fri Dec 11)</div>
        {plants.map((p) => (
          <div key={p.id} style={{ padding: "3px 0", borderTop: "1px solid #eee" }}>
            {p.name} [{kindOf(p)}, {p.icon ? "picked" : "guessed"}]: every {p.everyDays}d, last {p.lastWatered === 0 ? "today" : `${-p.lastWatered}d ago`} → {dueLabel(dueIn(p))}
          </div>
        ))}
        <button onClick={() => { setPlants(START); setPrev({}); }} style={{ marginTop: 10, padding: "6px 10px", cursor: "pointer" }}>Reset</button>
      </div>

      <Switcher current={vi} set={setVariant} />
    </div>
  );
}
