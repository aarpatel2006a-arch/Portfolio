import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

const COUNT = 200;

/**
 * Lightweight instanced particle field representing data points.
 * Golden-ratio distribution, scroll-responsive drift, mouse parallax.
 */
export function ParticleField({
  mouse,
}: {
  mouse: React.RefObject<{ x: number; y: number; sx: number; sy: number }>;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Pre-compute golden-ratio spiral positions
  const particles = useMemo(() => {
    const arr: { x: number; y: number; z: number; speed: number; size: number }[] = [];
    const phi = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < COUNT; i++) {
      const theta = (2 * Math.PI * i) / phi;
      const r = 1.8 + Math.sqrt(i / COUNT) * 3.5;
      arr.push({
        x: Math.cos(theta) * r,
        y: (i / COUNT - 0.5) * 5,
        z: Math.sin(theta) * r - 1,
        speed: 0.3 + (i % 7) * 0.1,
        size: 0.012 + Math.random() * 0.018,
      });
    }
    return arr;
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;
    const p = scrollData.progress;
    const sv = scrollData.smoothVelocity;
    const mx = mouse.current.sx;
    const my = mouse.current.sy;

    for (let i = 0; i < COUNT; i++) {
      const pt = particles[i];
      const drift = Math.sin(p * Math.PI * 2 * pt.speed + i) * 0.4;

      dummy.position.set(
        pt.x + mx * 0.3 + Math.sin(p * 3 + i * 0.1) * 0.2,
        pt.y + drift + sv * 1.5 + my * 0.2,
        pt.z - p * 1.5,
      );
      const s = pt.size * THREE.MathUtils.lerp(1, 0.3, p);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#b08d57"),
        transparent: true,
        opacity: 0.4,
      }),
    [],
  );

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]} material={mat}>
      <sphereGeometry args={[1, 6, 6]} />
    </instancedMesh>
  );
}
