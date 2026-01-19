export default function Legend() {
  return (
    <div
      style={{
        border: "1px solid #ddd",
        padding: "0.75rem",
        marginTop: "1rem",
        fontSize: "14px",
      }}
    >
      <h4 style={{ marginTop: 0 }}>Legend</h4>

      <p>
        <b>Edge Thickness:</b> Traffic flow (thicker means more vehicles)
      </p>

      <p>
        <b>Edge Color:</b>
        <br />
        <span style={{ color: "green" }}>Green</span> – Low congestion
        <br />
        <span style={{ color: "orange" }}>Orange</span> – Medium congestion
        <br />
        <span style={{ color: "red" }}>Red</span> – High congestion
      </p>

      <p>
        <b>Moving Dots:</b> Vehicles traveling along routes
      </p>

      <p>
        <b>Highlighted Path:</b> Dominant route chosen by most users
      </p>
    </div>
  );
}
