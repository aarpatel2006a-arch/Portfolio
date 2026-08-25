import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

interface DataNodesProps {
  mouseX: number;
  mouseY: number;
}

const NODE_COUNT = 12;

/**
 * Small data-indicator nodes floating around the main sphere.
 */
export function DataNodes({ mouseX, mouseY }: DataNodesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const nodeData = useMemo(() => {
    const data: { pos: [number, number, number]; phase: number }[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const theta = (i / NODE_COUNT) * Math.PI * 2;
      const phi = Math.acos(2 * ((i * 0.618) % 1) - 1);
      const r = 1.8 + (i % 3) * 0.3;
      data.push({
        pos: [
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi),
        ],
        phase: Math.random() * Math.PI * 2,
      });
    }
    return data;
  }, []);

  const lineGeo = useMemo(() => {
    const positions: number[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const a = nodeData[i].pos;
      const b = nodeData[(i + 4) % NODE_COUNT].pos;
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [nodeData]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    const s = scrollData.progress;
    const posAttr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;

    for (let i = 0; i < NODE_COUNT; i++) {
      const n = nodeData[i];
      const x = n.pos[0] + Math.sin(t * 0.3 + n.phase) * 0.08 + mouseX * 0.12;
      const y = n.pos[1] + Math.cos(t * 0.25 + n.phase) * 0.06 - s * 1.5 + mouseY * 0.08;
      const z = n.pos[2] + Math.sin(t * 0.2 + n.phase * 2) * 0.04;
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(NODE_COUNT * 3), 3]}
            count={NODE_COUNT}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#8a6a3f"
          size={0.06}
          transparent
          opacity={0.7}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#d1d1d1" transparent opacity={0.08} />
      </lineSegments>
    </group>
  );
}
