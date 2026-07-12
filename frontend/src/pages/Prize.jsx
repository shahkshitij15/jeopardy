import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Prize() {
  const navigate = useNavigate();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "2rem",
        gap: "2rem",
      }}
    >
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)" }}>What Does The Winner Get? 🏆</h1>

      {!imgFailed ? (
        <img
          src="/images/trophy.jpg"
          alt="The prize"
          onError={() => setImgFailed(true)}
          style={{
            maxWidth: "min(500px, 90vw)",
            maxHeight: "50vh",
            borderRadius: "20px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
          }}
        />
      ) : (
        <div style={{ fontSize: "8rem" }}>🏆</div>
      )}

      <div style={{ display: "flex", gap: "1rem" }}>
        <button className="party-btn secondary" onClick={() => navigate("/rules")}>
          ← Back
        </button>
        <button className="party-btn" onClick={() => navigate("/dashboard/board")}>
          Let's Play! →
        </button>
      </div>
    </div>
  );
}
