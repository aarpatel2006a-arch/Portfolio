import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

interface OrbitalRingsProps {
  mouseX: number;
  mouseY: number;
}

/**
 * 3 thin orbital rings at different orientations rotating with scroll.
 */
export function OrbitalRings({ mouseX, mouseY }: OrbitalRingsProps) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);

  const torusGeo1 = useMemo(() => new THREE.TorusGeometry(1.6, 0.008, 8, 128), []);
  const torusGeo2 = useMemo(() => new THREE.TorusGeometry(2.0, 0.006, 8, 128), []);
  const torusGeo3 = useMemo(() => new THREE.TorusGeometry(2.4, 0.005, 8, 128), []);

  const mat1 = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d1d1d1", transparent: true, opacity: 0.4, roughness: 0.3 }), []);
  const mat2 = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a6a3f", transparent: true, opacity: 0.3, roughness: 0.4 }), []);
  const mat3 = useMemo(() => new THREE.MeshStandardMaterial({ color: "#667085", transparent: true, opacity: 0.2, roughness: 0.5 }), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const scrollAngle = scrollData.progress * Math.PI * 2;

    if (ring1.current) {
      ring1.current.rotation.x = 0.3 + scrollAngle * 0.15 + mouseX * 0.1;
      ring1.current.rotation.z = t * 0.05 + mouseY * 0.05;
    }
    if (ring2.current) {
      ring2.current.rotation.y = 0.8 - scrollAngle * 0.12 + mouseX * 0.08;
      ring2.current.rotation.x = t * 0.03;
    }
    if (ring3.current) {
      ring3.current.rotation.z = 1.2 + scrollAngle * 0.1 + t * 0.02;
      ring3.current.rotation.y = mouseY * 0.06;
    }
  });

  return (
    <group>
      <mesh ref={ring1} geometry={torusGeo1} material={mat1} />
      <mesh ref={ring2} geometry={torusGeo2} material={mat2} />
      <mesh ref={ring3} geometry={torusGeo3} material={mat3} />
    </group>
  );
}
