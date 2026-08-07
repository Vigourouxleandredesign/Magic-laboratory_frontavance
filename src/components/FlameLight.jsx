import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAppControls } from "../hooks/useAppControls";
import { DEFAULT_FLAME } from "../config/lights";

export default function FlameLight({
  name = "Flamme",
  defaults = DEFAULT_FLAME,
  castShadow = true,
}) {
  const lightRef = useRef();

  const {
    position,
    intensity,
    color,
    distance,
    decay,
    flicker,
    flickerSpeed,
    flickerAmount,
    coreVisible,
    coreSize,
  } = useAppControls(name, {
    position: { value: defaults.position, step: 0.01 },
    intensity: { value: defaults.intensity, min: 0, max: 20, step: 0.1 },
    color: { value: defaults.color },
    distance: { value: defaults.distance, min: 0, max: 50, step: 0.5 },
    decay: { value: defaults.decay, min: 0, max: 3, step: 0.1 },
    flicker: defaults.flicker,
    flickerSpeed: {
      value: defaults.flickerSpeed,
      min: 1,
      max: 30,
      step: 1,
    },
    flickerAmount: {
      value: defaults.flickerAmount,
      min: 0,
      max: 1,
      step: 0.05,
    },
    coreVisible: defaults.coreVisible,
    coreSize: {
      value: defaults.coreSize,
      min: 0.01,
      max: 0.5,
      step: 0.01,
    },
  });

  useFrame(({ clock }) => {
    if (!lightRef.current) return;

    if (!flicker) {
      lightRef.current.intensity = intensity;
      return;
    }

    const t = clock.getElapsedTime();
    const noise =
      Math.sin(t * flickerSpeed) * 0.5 +
      Math.sin(t * flickerSpeed * 2.3) * 0.3 +
      Math.sin(t * flickerSpeed * 4.1) * 0.2;

    lightRef.current.intensity = intensity * (1 + noise * flickerAmount);
  });

  return (
    <group position={position}>
      <pointLight
        ref={lightRef}
        color={color}
        intensity={intensity}
        distance={distance}
        decay={decay}
        castShadow={castShadow}
        shadow-mapSize={[256, 256]}
        shadow-bias={-0.0001}
      />
      {coreVisible && (
        <mesh>
          <sphereGeometry args={[coreSize, 8, 8]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
