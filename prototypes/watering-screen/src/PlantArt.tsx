// PROTOTYPE — stylized flat illustrations, one per plant type (no photos).
export type Kind =
  | "monstera" | "pothos" | "fiddle" | "snake" | "zz" | "lily"
  | "calathea" | "spider" | "aloe" | "pearls" | "rubber" | "fern";

const G = "#2f8f4e", G2 = "#4cae6a", DK = "#1f6b3a";

function Pot() {
  return (
    <g>
      <path d="M30 70 L70 70 L65 95 L35 95 Z" fill="#d9825b" />
      <rect x="27" y="66" width="46" height="8" rx="2" fill="#c46d47" />
    </g>
  );
}

const leaves: Record<Kind, React.ReactNode> = {
  monstera: (
    <g>
      <path d="M50 68 L50 40" stroke={DK} strokeWidth="2" />
      <path d="M50 12 C20 14 14 44 50 52 C86 44 80 14 50 12 Z" fill={G} />
      {/* fenestrations */}
      <path d="M50 52 L50 18" stroke="#fafaf7" strokeWidth="1.5" />
      {[20, 30, 40].map((y) => (
        <g key={y}>
          <path d={`M24 ${y + 4} L40 ${y + 2}`} stroke="#fafaf7" strokeWidth="3" strokeLinecap="round" />
          <path d={`M76 ${y + 4} L60 ${y + 2}`} stroke="#fafaf7" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx="42" cy="28" rx="2.5" ry="2" fill="#fafaf7" />
      <ellipse cx="58" cy="34" rx="2.5" ry="2" fill="#fafaf7" />
    </g>
  ),
  pothos: (
    <g>
      <path d="M38 70 C20 75 18 88 14 96 M62 70 C80 75 82 88 86 96" stroke={DK} strokeWidth="1.5" fill="none" />
      {[[50, 40], [38, 52], [62, 52], [18, 84], [84, 86], [44, 30], [58, 32]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y + 10} C${x - 10} ${y + 2} ${x - 8} ${y - 8} ${x} ${y - 3} C${x + 8} ${y - 8} ${x + 10} ${y + 2} ${x} ${y + 10} Z`} fill={i % 2 ? "#c8d96f" : G2} />
      ))}
    </g>
  ),
  fiddle: (
    <g>
      <path d="M50 70 L50 10" stroke="#7a5a3a" strokeWidth="3" />
      {[[50, 14, 0], [38, 30, -30], [62, 34, 30], [40, 52, -40], [60, 56, 40]].map(([x, y, r], i) => (
        <path key={i} transform={`rotate(${r} ${x} ${y})`} d={`M${x} ${y - 11} C${x + 10} ${y - 11} ${x + 7} ${y} ${x + 9} ${y + 5} C${x + 9} ${y + 12} ${x - 9} ${y + 12} ${x - 9} ${y + 5} C${x - 7} ${y} ${x - 10} ${y - 11} ${x} ${y - 11} Z`} fill={i % 2 ? G : DK} />
      ))}
    </g>
  ),
  snake: (
    <g>
      {[[42, 10, -6], [50, 4, 0], [58, 12, 6], [36, 26, -14], [64, 24, 14]].map(([x, top, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} 70)`}>
          <path d={`M${x - 5} 70 C${x - 6} 40 ${x - 3} ${top + 10} ${x} ${top} C${x + 3} ${top + 10} ${x + 6} 40 ${x + 5} 70 Z`} fill={i % 2 ? "#3d7a4f" : "#2a5e3c"} stroke="#d6d36a" strokeWidth="1.5" />
          <path d={`M${x - 3} 60 L${x + 3} 56 M${x - 3} 46 L${x + 3} 42 M${x - 2} 32 L${x + 2} 28`} stroke="#8fbf8f" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  ),
  zz: (
    <g>
      {[[-25, 40], [0, 50], [25, 40]].map(([r, len], i) => (
        <g key={i} transform={`rotate(${r} 50 70)`}>
          <path d={`M50 70 L50 ${70 - len - 8}`} stroke={DK} strokeWidth="2" />
          {Array.from({ length: 5 }, (_, j) => (
            <g key={j}>
              <ellipse cx="44" cy={66 - j * (len / 5) - 6} rx="5" ry="3" fill="#1e7a45" transform={`rotate(-20 44 ${66 - j * (len / 5) - 6})`} />
              <ellipse cx="56" cy={66 - j * (len / 5) - 6} rx="5" ry="3" fill="#1e7a45" transform={`rotate(20 56 ${66 - j * (len / 5) - 6})`} />
            </g>
          ))}
        </g>
      ))}
    </g>
  ),
  lily: (
    <g>
      {[-35, -12, 12, 35].map((r, i) => (
        <path key={i} transform={`rotate(${r} 50 70)`} d="M50 70 C40 50 42 32 50 22 C58 32 60 50 50 70 Z" fill={i % 2 ? G : DK} />
      ))}
      <path d="M50 62 L50 20" stroke={G2} strokeWidth="2" />
      <path d="M50 8 C40 14 40 30 50 34 C60 30 60 14 50 8 Z" fill="#ffffff" stroke="#d8d8d8" />
      <rect x="48.5" y="18" width="3" height="12" rx="1.5" fill="#f2e394" />
    </g>
  ),
  calathea: (
    <g>
      {[-40, -15, 15, 40].map((r, i) => (
        <g key={i} transform={`rotate(${r} 50 70)`}>
          <ellipse cx="50" cy="36" rx="12" ry="22" fill="#2e6b4a" />
          <ellipse cx="50" cy="36" rx="7" ry="16" fill="#7fbf8e" />
          <path d="M50 16 L50 58 M50 26 L44 22 M50 26 L56 22 M50 36 L43 32 M50 36 L57 32 M50 46 L44 42 M50 46 L56 42" stroke="#2e6b4a" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  ),
  spider: (
    <g fill="none" strokeLinecap="round">
      {[[-1, 10], [-1, 30], [-1, 50], [1, 10], [1, 30], [1, 50], [0, 0]].map(([s, a], i) => (
        <path key={i} d={s === 0 ? "M50 70 C50 40 52 20 54 8" : `M50 70 C${50 + s * a * 0.4} 40 ${50 + s * (a + 20)} 30 ${50 + s * (a * 0.6 + 26)} ${40 + a * 0.6}`} stroke={i % 2 ? "#5aa860" : "#cfe8b8"} strokeWidth="4" />
      ))}
      <path d="M50 70 C70 80 80 82 86 92" stroke="#a5c97a" strokeWidth="1.5" />
      <path d="M82 92 L86 86 M86 92 L90 86 M86 92 L92 92" stroke="#5aa860" strokeWidth="2" />
    </g>
  ),
  aloe: (
    <g>
      {[-50, -28, -10, 10, 28, 50].map((r, i) => (
        <g key={i} transform={`rotate(${r} 50 70)`}>
          <path d="M45 70 C46 50 48 30 50 18 C52 30 54 50 55 70 Z" fill={i % 2 ? "#6fae8a" : "#5a9a78"} />
          <path d="M45.5 60 L43 58 M45.8 50 L43.5 48 M54.5 60 L57 58 M54.2 50 L56.5 48" stroke="#e6f0c8" strokeWidth="1.2" />
        </g>
      ))}
    </g>
  ),
  pearls: (
    <g>
      {[22, 38, 50, 62, 78].map((x, i) => {
        const len = [24, 18, 12, 20, 26][i];
        return (
          <g key={x}>
            <path d={`M50 70 C${x} 74 ${x} 76 ${x} ${76 + len}`} stroke="#6b8f5a" strokeWidth="1" fill="none" />
            {Array.from({ length: Math.round(len / 5) + 2 }, (_, j) => (
              <circle key={j} cx={x + (j % 2 ? 1.5 : -1.5)} cy={70 + j * 5} r="2.8" fill="#8cc56a" stroke="#5c8f45" strokeWidth=".6" />
            ))}
          </g>
        );
      })}
      {[[42, 64], [50, 62], [58, 64], [46, 58], [54, 58]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#8cc56a" stroke="#5c8f45" strokeWidth=".6" />)}
    </g>
  ),
  rubber: (
    <g>
      <path d="M50 70 L50 12" stroke="#6b3a3a" strokeWidth="3" />
      {[[50, 16, 0], [40, 32, -40], [60, 38, 40], [40, 52, -55], [60, 58, 55]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="8" ry="13" fill={i % 2 ? "#1f3d2c" : "#2b4f39"} />
          <path d={`M${x} ${y - 12} L${x} ${y + 12}`} stroke="#a33b4a" strokeWidth="1.2" />
          <ellipse cx={x - 3} cy={y - 4} rx="2" ry="5" fill="#ffffff" opacity=".18" />
        </g>
      ))}
    </g>
  ),
  fern: (
    <g>
      {[-60, -35, -12, 12, 35, 60].map((r, i) => (
        <g key={i} transform={`rotate(${r} 50 70)`}>
          <path d="M50 70 C50 50 50 30 50 12" stroke={G} strokeWidth="1.5" fill="none" />
          {Array.from({ length: 9 }, (_, j) => {
            const y = 64 - j * 6, w = 9 - j * 0.8;
            return (
              <g key={j}>
                <path d={`M50 ${y} L${50 - w} ${y - 4}`} stroke="#5fb15f" strokeWidth="2.5" strokeLinecap="round" />
                <path d={`M50 ${y} L${50 + w} ${y - 4}`} stroke="#5fb15f" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  ),
};

export function PlantArt({ kind, size = 44, bg = "#eef5ea" }: { kind: Kind; size?: number; bg?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ background: bg, borderRadius: size * 0.28, flexShrink: 0 }}>
      {leaves[kind]}
      <Pot />
    </svg>
  );
}
