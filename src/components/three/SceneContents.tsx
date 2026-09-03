import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DataSphere } from "./DataSphere";
import { OrbitalRings } from "./OrbitalRings";
import { ParticleField } from "./ParticleField";
import { DataNodes } from "./DataNodes";
import { scrollData } from "./scroll-data";
import { useMousePosition } from "@/hooks/use-mouse-position";

/**
 * Camera rig — drives perspective camera position via scroll + mouse.
 * All child components read from the module-level scrollData singleton.
 */
function CameraRig({
  mouse,
}: {
  mouse: React.RefObject<{ x: number; y: number; sx: number; sy: number }>;
}) {
  const { camera } = useThree();

  useFrame(() => {
    const p = scrollData.progress;
    const sv = scrollData.smoothVelocity;
    const mx = mouse.current.sx;
    const my = mouse.current.sy;

    // Smooth mouse lerp
    mouse.current.sx += (mouse.current.x - mouse.current.sx) * 0.06;
    mouse.current.sy += (mouse.current.y - mouse.current.sy) * 0.06;

    // Camera: starts pulled back, moves forward on scroll, lateral drift
    const camZ = THREE.MathUtils.lerp(5, 3, p) + Math.abs(sv) * 0.3;
    const camX = mx * 0.25 + Math.sin(p * Math.PI * 2) * 0.3;
    const camY = my * 0.15 - p * 0.4;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, -p * 0.5, 0);
  });

  return null;
}

/**
 * Studio lighting — ambient + directional + point + blue accent rim.
 * Subtly responds to scroll and mouse.
 */
function StudioLighting({
  mouse,
}: {
  mouse: React.RefObject<{ x: number; y: number; sx: number; sy: number }>;
}) {
  const pointRef = useRef<THREE.PointLight>(null!);
  const rimRef = useRef<THREE.PointLight>(null!);

  useFrame(() => {
    const p = scrollData.progress;
    const mx = mouse.current.sx;
    const my = mouse.current.sy;

    if (pointRef.current) {
      pointRef.current.position.x = 2 + mx * 1.5;
      pointRef.current.position.y = 2 + my * 0.8;
      pointRef.current.intensity = THREE.MathUtils.lerp(1.2, 0.3, p);
    }
    if (rimRef.current) {
      rimRef.current.position.x = -2 + mx * 0.5;
      rimRef.current.position.y = -1 + my * 0.3;
      rimRef.current.intensity = THREE.MathUtils.lerp(0.8, 0, p);
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} color="#e8e0d4" />
      <directionalLight position={[3, 4, 5]} intensity={0.6} color="#ffffff" />
      <pointLight ref={pointRef} position={[2, 2, 3]} intensity={1.2} color="#ffffff" distance={10} />
      <pointLight ref={rimRef} position={[-2, -1, 2]} intensity={0.8} color="#2563eb" distance={8} />
    </>
  );
}

/**
 * Main scene contents — camera, lighting, objects.
 * Reads from the module-level scrollData singleton (zero React re-renders).
 */
export default function SceneContents() {
  const mouse = useMousePosition();

  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50, near: 0.1, far: 50 }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent" }}
    >
      <CameraRig mouse={mouse} />
      <StudioLighting mouse={mouse} />
      <DataSphere mouse={mouse} />
      <OrbitalRings mouse={mouse} />
      <DataNodes mouse={mouse} />
      <ParticleField mouse={mouse} />
    </Canvas>
  );
}
