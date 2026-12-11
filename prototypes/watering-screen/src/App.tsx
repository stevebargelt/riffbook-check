// PROTOTYPE, throwaway: the watering screen, reduced to its core action (desktop layout).
export function App() {
  return (
    <main>
      <h1>Plants</h1>
      <button
        onClick={() => alert("watered")}
        style={{ fontSize: 28, padding: "16px 40px", borderRadius: 12 }}
      >
        Water
      </button>
    </main>
  );
}
