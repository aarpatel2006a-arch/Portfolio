import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

/**
 * 3 thin orbital rings at different radii, orientations and speeds.
 * Scroll-linked rotation with mouse-responsive tilt.
 */
export function OrbitalRings({
  mouse,
}: {
  mouse: React.RefObject<{ x: number; y: number; sx: number; sy: number }>;
}) {
  const r1 = useRef<THREE.Mesh>(null!);
  const r2 = useRef<THREE.Mesh>(null!);
  const r3 = useRef<THREE.Mesh>(null!);

  const makeMat = (color: string, opacity: number) =>
    useMemo(
      () =>
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color),
          transparent: true,
          opacity,
          side: THREE.DoubleSide,
        }),
      [color, opacity],
    );

  const mat1 = makeMat("#b08d57", 0.2);
  const mat2 = makeMat("#8a8a9a", 0.15);
  const mat3 = makeMat("#2563eb", 0.12);

  useFrame(() => {
    const p = scrollData.progress;
    const sv = scrollData.smoothVelocity;
    const mx = mouse.current.sx * 0.1;
    const my = mouse.current.sy * 0.06;

    [r1, r2, r3].forEach((r) => {
      if (!r.current) return;
      const s = THREE.MathUtils.lerp(1, 0.3, p);
      r.current.scale.setScalar(s);
    });

    // Ring 1 — bronze, slow clockwise
    if (r1.current) {
      r1.current.rotation.z = p * Math.PI * 0.8 + sv * 1.5;
      r1.current.rotation.x = 0.4 + my * 0.2;
      r1.current.rotation.y = mx * 0.15;
      mat1.opacity = THREE.MathUtils.lerp(0.2, 0, Math.max(0, (p - 0.7) / 0.3));
    }
    // Ring 2 — silver, medium counter-clockwise
    if (r2.current) {
      r2.current.rotation.z = -p * Math.PI * 1.1 + sv * 2;
      r2.current.rotation.x = -0.3 + mx * 0.15;
      r2.current.rotation.y = 0.5 + my * 0.1;
      mat2.opacity = THREE.MathUtils.lerp(0.15, 0, Math.max(0, (p - 0.7) / 0.3));
    }
    // Ring 3 — blue accent, faster
    if (r3.current) {
      r3.current.rotation.z = p * Math.PI * 1.6 + sv * 2.5;
      r3.current.rotation.x = 1.2 + my * 0.25;
      r3.current.rotation.y = -0.3 + mx * 0.12;
      mat3.opacity = THREE.MathUtils.lerp(0.12, 0, Math.max(0, (p - 0.7) / 0.3));
    }
  });

  return (
    <group>
      <mesh ref={r1} material={mat1}>
        <torusGeometry args={[1.6, 0.008, 16, 100]} />
      </mesh>
      <mesh ref={r2} material={mat2}>
        <torusGeometry args={[2.0, 0.006, 16, 100]} />
      </mesh>
      <mesh ref={r3} material={mat3}>
        <torusGeometry args={[2.4, 0.005, 16, 100]} />
      </mesh>
    </group>
  );
}
