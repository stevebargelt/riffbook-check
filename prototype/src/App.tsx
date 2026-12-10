// PROTOTYPE, throwaway. The watering screen: one big blue "Water now" button.
// Settings screen was stopped at the owner's request; earlier versions (watering A/B/C variants,
// settings variants) are in this branch's git history.
export function App() {
  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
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
