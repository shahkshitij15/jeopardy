import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { burstConfetti } from "../components/Confetti.js";

export default function Landing() {
  const navigate = useNavigate();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    burstConfetti();
  }, []);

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
      {!imgFailed && (
        <img
          src="/images/meghna.jpg"
          alt="Meghna"
          onError={() => setImgFailed(true)}
          style={{
            width: "220px",
            height: "220px",
            objectFit: "cover",
            borderRadius: "50%",
            border: "6px solid #ffd23f",
            boxShadow: "0 15px 40px rgba(0,0,0,0.4)",
          }}
        />
      )}
      <div style={{ fontSize: "4.5rem" }}>🎉🎂🏠🎊</div>
      <h1
        style={{
          fontSize: "clamp(2.5rem, 6vw, 5rem)",
          lineHeight: 1.1,
          background: "linear-gradient(135deg, #ffd23f, #ff2e93, #33e0c8)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          maxWidth: "1000px",
        }}
      >
        Happy Birthday &amp; Happy Housewarming Meghna!
      </h1>
      <h2 style={{ fontSize: "clamp(1.3rem, 3vw, 2rem)", opacity: 0.9, fontWeight: 600 }}>
        Welcome to Trivia Night 🎉
      </h2>
      <button className="party-btn" onClick={() => navigate("/teams")} style={{ marginTop: "1.5rem" }}>
        Let's Go! →
      </button>
    </div>
  );
}
