import { useEffect, useRef } from "react";
import "./ChristmasEffects.css";

// Seasonal decoration: sparkling snowfall + Santa's sleigh that drops a gift
// with the Early Bird offer when it reaches the middle of the screen.
// To switch it off after the holidays, remove <ChristmasEffects /> from App.jsx.

// Santa sleigh + gift drop with the offer. Set to true to bring it back.
const SHOW_SANTA = false;
const SLEIGH_INTERVAL_MS = 25000;
const FLIGHT_MS = 12000; // must match the .flying animation duration in the CSS
const OFFER_TEXT = "Early Bird Offer";
const OFFER_DISCOUNT = "10% OFF";

function ChristmasEffects() {
  const canvasRef = useRef(null);
  const sleighRef = useRef(null);
  const giftLayerRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let frameId;
    const timers = [];

    const makeFlake = (startAnywhere) => ({
      x: Math.random() * width,
      y: startAnywhere ? Math.random() * height : -10,
      r: Math.random() * 2.6 + 0.9,
      speed: Math.random() * 0.8 + 0.4,
      drift: Math.random() * 0.6 - 0.3,
      sway: Math.random() * Math.PI * 2,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.08 + 0.03,
      star: Math.random() < 0.3, // some flakes are 4-point sparkles
    });

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 50 : 120;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const drawSparkle = (x, y, size) => {
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.quadraticCurveTo(x, y, x + size, y);
      ctx.quadraticCurveTo(x, y, x, y + size);
      ctx.quadraticCurveTo(x, y, x - size, y);
      ctx.quadraticCurveTo(x, y, x, y - size);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.sway += 0.01;
        f.twinkle += f.twinkleSpeed;
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.sway) * 0.3;
        if (f.y > height + 10) Object.assign(f, makeFlake(false));
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        const glow = (Math.sin(f.twinkle) + 1) / 2; // 0..1
        const alpha = 0.45 + glow * 0.55;
        ctx.shadowColor = `rgba(120, 160, 215, ${0.6 + glow * 0.4})`;
        ctx.shadowBlur = 4 + glow * 10;
        ctx.fillStyle = glow > 0.85 ? `rgba(255, 255, 255, ${alpha})` : `rgba(214, 230, 247, ${alpha})`;

        if (f.star) {
          drawSparkle(f.x, f.y, f.r * (2.2 + glow * 1.6));
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      frameId = requestAnimationFrame(draw);
    };

    const dropGift = () => {
      const sleigh = sleighRef.current;
      const layer = giftLayerRef.current;
      if (!sleigh || !layer) return;
      const rect = sleigh.getBoundingClientRect();

      const gift = document.createElement("div");
      gift.className = "xmas-gift";
      gift.style.left = `${rect.left + rect.width * 0.75}px`;
      gift.style.top = `${rect.bottom - 10}px`;
      gift.innerHTML = `
        <div class="xmas-gift-box">🎁</div>
        <div class="xmas-offer">
          <span class="xmas-offer-title">${OFFER_TEXT}</span>
          <strong class="xmas-offer-discount">${OFFER_DISCOUNT}</strong>
        </div>`;
      layer.appendChild(gift);

      // Fall to roughly the middle of the screen, then burst open.
      const fallDistance = Math.max(80, height * 0.5 - rect.bottom);
      gift.style.setProperty("--fall", `${fallDistance}px`);
      requestAnimationFrame(() => gift.classList.add("falling"));
      timers.push(setTimeout(() => gift.classList.add("opened"), 1400));
      timers.push(setTimeout(() => gift.remove(), 6500));
    };

    const flySleigh = () => {
      const sleigh = sleighRef.current;
      if (!sleigh) return;
      sleigh.style.top = `${6 + Math.random() * 12}%`;
      sleigh.classList.remove("flying");
      void sleigh.offsetWidth; // restart the CSS animation
      sleigh.classList.add("flying");
      timers.push(setTimeout(dropGift, FLIGHT_MS * 0.5));
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    if (SHOW_SANTA) timers.push(setTimeout(flySleigh, 3000));
    const sleighTimer = SHOW_SANTA ? setInterval(flySleigh, SLEIGH_INTERVAL_MS) : null;

    return () => {
      cancelAnimationFrame(frameId);
      timers.forEach(clearTimeout);
      clearInterval(sleighTimer);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="christmas-effects" aria-hidden="true">
      <canvas ref={canvasRef} className="snow-canvas" />
      <div ref={sleighRef} className="santa-sleigh" hidden={!SHOW_SANTA}>
        <span className="reindeer">🦌</span>
        <span className="reindeer">🦌</span>
        <span className="reindeer">🦌</span>
        <span className="sleigh">🛷</span>
        <span className="santa">🎅</span>
      </div>
      <div ref={giftLayerRef} className="gift-layer" />
    </div>
  );
}

export default ChristmasEffects;
