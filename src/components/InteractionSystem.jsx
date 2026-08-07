import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAppControls } from "../hooks/useAppControls";
import * as THREE from "three";
import { INTERACTABLES } from "../config/interactables";

const _robotPos = new THREE.Vector3();

export default function InteractionSystem({
  robotRef,
  onNearbyChange,
}) {
  const nearbyIdRef = useRef(null);

  const positions = useAppControls("Interactions", {
    book: { value: [...INTERACTABLES[0].position], step: 0.01 },
    character: { value: [...INTERACTABLES[1].position], step: 0.01 },
    throne: { value: [...INTERACTABLES[2].position], step: 0.01 },
    showHelpers: false,
  });

  const points = INTERACTABLES.map((item) => ({
    ...item,
    position: positions[item.id] ?? item.position,
  }));

  useFrame(() => {
    const robot = robotRef?.current;
    if (!robot) {
      if (nearbyIdRef.current !== null) {
        nearbyIdRef.current = null;
        onNearbyChange?.(null);
      }
      return;
    }

    robot.getWorldPosition(_robotPos);

    let closest = null;
    let closestDist = Infinity;

    for (const point of points) {
      const [x, , z] = point.position;
      const dist = Math.hypot(_robotPos.x - x, _robotPos.z - z);
      if (dist <= point.radius && dist < closestDist) {
        closest = point;
        closestDist = dist;
      }
    }

    const nextId = closest?.id ?? null;
    if (nextId !== nearbyIdRef.current) {
      nearbyIdRef.current = nextId;
      onNearbyChange?.(closest);
    }
  });

  useEffect(() => {
    return () => onNearbyChange?.(null);
  }, [onNearbyChange]);

  if (!positions.showHelpers) return null;

  return (
    <group>
      {points.map((point) => (
        <mesh key={point.id} position={point.position}>
          <sphereGeometry args={[point.radius, 16, 16]} />
          <meshBasicMaterial color="#f0c674" wireframe transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}
