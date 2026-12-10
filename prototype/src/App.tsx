// PROTOTYPE, throwaway. The watering screen: one big blue "Water now" button.
// (The earlier A/B/C variants are in this branch's git history.)
export function App() {
  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", margin: 0, fontFamily: "system-ui" }}>
      <button
        style={{
          padding: "32px 64px", fontSize: 40, fontWeight: 700, color: "white", background: "#1e6fd9",
          border: "none", borderRadius: 24, boxShadow: "0 8px 24px #1e6fd955", cursor: "pointer",
        }}
      >
        Water now
      </button>
    </main>
  );
}
