import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

/**
 * Central analytical data sphere — transparent glass icosahedron
 * with a wireframe overlay and a small glowing core.
 * Represents business intelligence / data / decision-making.
 */
export function DataSphere({
  mouse,
}: {
  mouse: React.RefObject<{ x: number; y: number; sx: number; sy: number }>;
}) {
  const group = useRef<THREE.Group>(null!);
  const wireframe = useRef<THREE.Mesh>(null!);
  const core = useRef<THREE.Mesh>(null!);

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#1a1a2e"),
        metalness: 0.15,
        roughness: 0.2,
        transmission: 0.85,
        thickness: 0.6,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ior: 1.45,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const wireMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#b08d57"),
        wireframe: true,
        transparent: true,
        opacity: 0.25,
      }),
    [],
  );

  const coreMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#2563eb"),
        transparent: true,
        opacity: 0.35,
      }),
    [],
  );

  useFrame(() => {
    if (!group.current) return;
    const p = scrollData.progress;
    const sv = (scrollData.smoothVelocity *= 0.95);

    // Scroll-driven position: centered → drift right → deeper → fade
    const x = Math.sin(p * Math.PI) * 0.8;
    const y = -p * 1.5;
    const z = -p * 2;
    const scale = THREE.MathUtils.lerp(1, 0.35, p);

    // Mouse influence (damped)
    const mx = mouse.current.sx * 0.12;
    const my = mouse.current.sy * 0.08;

    group.current.position.set(x + mx, y + my, z);
    group.current.scale.setScalar(scale);

    // Rotation driven by scroll + velocity
    group.current.rotation.y = p * Math.PI * 1.2 + sv * 2;
    group.current.rotation.x = p * 0.4 + my * 0.3;

    // Wireframe spins faster
    if (wireframe.current) {
      wireframe.current.rotation.y = -p * Math.PI * 2 + sv * 3;
      wireframe.current.rotation.z = p * 0.6;
    }

    // Core pulses subtly
    if (core.current) {
      const pulse = 0.35 + Math.sin(p * Math.PI * 4) * 0.12;
      coreMat.opacity = pulse;
      core.current.rotation.y = p * Math.PI;
    }

    // Fade out toward end
    glassMat.opacity = THREE.MathUtils.lerp(0.6, 0, Math.max(0, (p - 0.75) / 0.25));
    wireMat.opacity = THREE.MathUtils.lerp(0.25, 0, Math.max(0, (p - 0.75) / 0.25));
  });

  return (
    <group ref={group}>
      {/* Glass outer shell */}
      <mesh material={glassMat}>
        <icosahedronGeometry args={[1.15, 2]} />
      </mesh>
      {/* Wireframe overlay */}
      <mesh ref={wireframe} material={wireMat}>
        <icosahedronGeometry args={[1.2, 1]} />
      </mesh>
      {/* Glowing core */}
      <mesh ref={core} material={coreMat}>
        <icosahedronGeometry args={[0.3, 1]} />
      </mesh>
    </group>
  );
}
