import { Suspense, useEffect, useState, lazy } from "react";
import { Canvas } from "@react-three/fiber";
import { useMousePosition } from "@/hooks/use-mouse-position";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

/**
 * Fixed-position canvas that sits behind the HTML content layer.
 * Renders the full 3D scene: DataSphere + OrbitalRings + Particles + DataNodes.
 * Completely non-interactive (pointer-events: none) — decorative only.
 * Lazy-loads the SceneContents to avoid blocking initial paint.
 */
const SceneContents = lazy(() =>
  import("./SceneContents").then((m) => ({ default: m.SceneContents })),
);

export function SceneCanvas() {
  const [ready, setReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const mouse = useMousePosition();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Delay canvas mount so the preloader/hero can paint first
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!ready || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={isMobile ? 1 : [1, 1.5]}
        gl={{
          alpha: true,
          antialias: !isMobile,
          powerPreference: "default",
          stencil: false,
          depth: true,
        }}
        style={{ background: "transparent" }}
        frameloop="always"
      >
        <Suspense fallback={null}>
          <SceneContents
            mouseX={mouse.x}
            mouseY={mouse.y}
            isMobile={isMobile}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
