import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/dashboard/board", label: "🎯 Trivia Time" },
  { to: "/dashboard/score", label: "🏆 Score" },
  { to: "/dashboard/teams", label: "👥 Teams" },
  { to: "/dashboard/rules", label: "📜 Rules" },
  { to: "/dashboard/admin", label: "⚙️ Admin" },
];

export default function Dashboard() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <nav
        style={{
          width: collapsed ? "0px" : "230px",
          flexShrink: 0,
          padding: collapsed ? "1.5rem 0" : "1.5rem 1rem",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
          background: "rgba(0,0,0,0.25)",
          borderRight: collapsed ? "none" : "1px solid rgba(255,255,255,0.12)",
          transition: "width 0.2s ease, padding 0.2s ease",
        }}
      >
        <h2 style={{ fontSize: "1.3rem", textAlign: "center", marginBottom: "1rem", whiteSpace: "nowrap" }}>
          🎉 Trivia Night
        </h2>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: "block",
              padding: "0.9rem 1rem",
              borderRadius: "14px",
              fontSize: "1.15rem",
              fontWeight: 700,
              textDecoration: "none",
              color: "#fff",
              whiteSpace: "nowrap",
              background: isActive ? "linear-gradient(135deg, #ff2e93, #4b1585)" : "transparent",
              transition: "background 0.15s ease",
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        title={collapsed ? "Show nav" : "Hide nav"}
        style={{
          alignSelf: "flex-start",
          marginTop: "1.5rem",
          border: "none",
          borderRadius: "0 10px 10px 0",
          background: "rgba(0,0,0,0.35)",
          color: "#fff",
          fontSize: "1rem",
          padding: "0.6rem 0.4rem",
          cursor: "pointer",
        }}
      >
        {collapsed ? "▶" : "◀"}
      </button>

      <main style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}
