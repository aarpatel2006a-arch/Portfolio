import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData, useScrollBridge } from "./scroll-data";
import { DataSphere } from "./DataSphere";
import { OrbitalRings } from "./OrbitalRings";
import { ParticleField } from "./ParticleField";
import { DataNodes } from "./DataNodes";

interface SceneContentsProps {
  mouseX: number;
  mouseY: number;
  isMobile: boolean;
}

/**
 * Orchestrates the complete 3D scene. Camera is driven by scrollData.
 */
export function SceneContents({ mouseX, mouseY, isMobile }: SceneContentsProps) {
  useScrollBridge();

  useFrame(({ camera }) => {
    const cam = camera as THREE.PerspectiveCamera;
    const s = scrollData.progress;
    const v = scrollData.velocity;

    // Camera moves forward through the scene
    const targetZ = 5 - s * 2.5;
    const targetX = Math.sin(s * Math.PI * 2) * 0.6 + mouseX * 0.3;
    const targetY = -s * 0.5 + mouseY * 0.2;

    cam.position.z += (targetZ - cam.position.z) * 0.04;
    cam.position.x += (targetX - cam.position.x) * 0.03;
    cam.position.y += (targetY - cam.position.y) * 0.03;

    cam.lookAt(
      Math.sin(s * Math.PI) * 0.3,
      -s * 0.3,
      -s * 2,
    );

    // Subtle FOV nudge on fast scroll
    const baseFov = isMobile ? 55 : 50;
    const targetFov = baseFov + Math.abs(v) * 3;
    cam.fov += (targetFov - cam.fov) * 0.05;
    cam.updateProjectionMatrix();
  });

  return (
    <>
      {/* Studio lighting */}
      <ambientLight intensity={0.3} color="#f7f4ee" />
      <directionalLight position={[3, 4, 5]} intensity={0.8} color="#ffffff" />
      <pointLight position={[-3, 2, 2]} intensity={0.4} color="#8a6a3f" />
      <pointLight position={[2, -3, 3]} intensity={0.2} color="#24364d" />
      <directionalLight position={[0, 0, -5]} intensity={0.15} color="#38bdf8" />

      {/* 3D Objects — all read scrollData internally via useFrame */}
      <DataSphere mouseX={mouseX} mouseY={mouseY} />
      <OrbitalRings mouseX={mouseX} mouseY={mouseY} />
      <DataNodes mouseX={mouseX} mouseY={mouseY} />

      {!isMobile && (
        <ParticleField
          count={200}
          mouseX={mouseX}
          mouseY={mouseY}
        />
      )}
    </>
  );
}
