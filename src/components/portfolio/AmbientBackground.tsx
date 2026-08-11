import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

/**
 * Ambient environment (LEVEL 3 motion — automatically reduced or disabled on
 * weaker devices, touch devices and under reduced motion).
 * Supports the content without ever competing with it.
 */
export function AmbientBackground() {
  const prefersReduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReduced;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;
    // Throttle to ~30fps: the particles drift slowly, and halving the frame
    // rate halves the canvas work — keeps the tab light so the preview never
    // feels like it's stalling or being reloaded by the browser.
    const frameMs = 1000 / 30;
    let lastFrame = 0;

    type Particle = {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
    };
    let particles: Particle[] = [];

    const colors = ["#b0892f", "#c9b97e", "#9a8450", "#be5a33"];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // density scales with screen size; touch devices get a fraction
      const density = coarse ? 14000 : 32000;
      const count = Math.min(46, Math.max(10, Math.floor((width * height) / density)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.7,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.05 - Math.random() * 0.22,
        alpha: 0.12 + Math.random() * 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (time: number) => {
      if (!running) return;
      if (time - lastFrame >= frameMs) {
        lastFrame = time;
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -4) {
            p.y = height + 4;
            p.x = Math.random() * width;
          }
          if (p.x < -4) p.x = width + 4;
          if (p.x > width + 4) p.x = -4;
        }
        draw();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running && !raf) raf = requestAnimationFrame(tick);
      if (!running) cancelAnimationFrame(raf);
    };

    resize();
    if (!reduced) {
      raf = requestAnimationFrame(tick);
    } else {
      draw(); // single static frame — no animation loop
    }

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(raf);
    };
  }, [prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* soft ambient light */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(52% 42% at 78% 12%, rgba(217,190,110,0.12), transparent 70%)," +
            "radial-gradient(46% 38% at 14% 30%, rgba(190,90,51,0.06), transparent 70%)," +
            "radial-gradient(40% 34% at 55% 88%, rgba(176,137,47,0.09), transparent 70%)",
        }}
      />
      {/* drifting orbs (restrained) */}
      <div className="orb animate-drift-a left-[-8%] top-[6%] h-[26rem] w-[26rem] bg-[#ead9a0]/45" />
      <div className="orb animate-drift-b right-[-6%] top-[38%] h-[22rem] w-[22rem] bg-[#e3c9a8]/40" />
      <div className="orb animate-drift-a left-[32%] bottom-[-10%] h-[24rem] w-[24rem] bg-[#efe6c8]/55" style={{ animationDelay: "-12s" }} />
      {/* fine grid */}
      <div className="grid-lines absolute inset-0" />
      {/* film grain */}
      <div className="noise absolute inset-0" />
      {/* particles */}
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
