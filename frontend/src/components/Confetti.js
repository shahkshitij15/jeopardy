import confetti from "canvas-confetti";

export function burstConfetti() {
  const colors = ["#ff2e93", "#ffd23f", "#33e0c8", "#ff8fc7"];
  confetti({
    particleCount: 140,
    spread: 90,
    origin: { y: 0.6 },
    colors,
  });
  setTimeout(() => {
    confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 }, colors });
    confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 }, colors });
  }, 200);
}
