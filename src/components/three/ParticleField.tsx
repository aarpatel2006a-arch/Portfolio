import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

interface ParticleFieldProps {
  count?: number;
  mouseX: number;
  mouseY: number;
}

/**
 * Floating data-point particles — instanced for performance.
 */
export function ParticleField({ count = 200, mouseX, mouseY }: ParticleFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr: { x: number; y: number; z: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 3 + Math.random() * 8;
      arr.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        speed: 0.15 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const s = scrollData.progress;
    const v = scrollData.velocity;
    const scrollOffset = s * 6;
    const velBoost = 1 + Math.abs(v) * 0.3;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.3 + mouseX * 0.4,
        p.y - scrollOffset * p.speed + Math.cos(t * p.speed * 0.7 + p.phase) * 0.2 + mouseY * 0.2,
        p.z + Math.sin(t * p.speed * 0.5) * 0.15,
      );
      const sc = (0.02 + Math.sin(t + i) * 0.005) * velBoost;
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#8a6a3f" transparent opacity={0.35} depthWrite={false} />
    </instancedMesh>
  );
}
