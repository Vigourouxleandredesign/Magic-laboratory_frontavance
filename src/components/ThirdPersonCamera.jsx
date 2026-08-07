import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useAppControls } from "../hooks/useAppControls";
import * as THREE from "three";
import { THIRD_PERSON_CAMERA } from "../config/models";

const _robotPosition = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _desired = new THREE.Vector3();

export default function ThirdPersonCamera({
  target,
  name = "Caméra 3e personne",
}) {
  const { camera } = useThree();
  const currentPosition = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  const { distance, height, lookAhead, lookAtHeight, smoothness, fov, near, far } =
    useAppControls(name, {
      distance: {
        value: THIRD_PERSON_CAMERA.distance,
        min: 0.05,
        max: 2,
        step: 0.01,
      },
      height: {
        value: THIRD_PERSON_CAMERA.height,
        min: 0,
        max: 1,
        step: 0.01,
      },
      lookAhead: {
        value: THIRD_PERSON_CAMERA.lookAhead,
        min: 0.05,
        max: 2,
        step: 0.01,
      },
      lookAtHeight: {
        value: THIRD_PERSON_CAMERA.lookAtHeight,
        min: -0.5,
        max: 0.5,
        step: 0.01,
      },
      smoothness: {
        value: THIRD_PERSON_CAMERA.smoothness,
        min: 1,
        max: 20,
        step: 0.5,
      },
      fov: { value: THIRD_PERSON_CAMERA.fov, min: 30, max: 90, step: 1 },
      near: { value: THIRD_PERSON_CAMERA.near, min: 0.01, max: 10, step: 0.01 },
      far: { value: THIRD_PERSON_CAMERA.far, min: 100, max: 5000, step: 100 },
    });

  useLayoutEffect(() => {
    initialized.current = false;
  }, [distance, height, lookAhead]);

  useFrame((_, delta) => {
    const robot = target?.current;
    if (!robot) return;

    const dt = Math.min(delta, 0.05);
    robot.getWorldPosition(_robotPosition);

    // Avant visuel du robot.glb = +Z (œil). Caméra derrière, regarde devant.
    _forward.set(0, 0, 1).applyQuaternion(robot.quaternion);
    _forward.y = 0;
    _forward.normalize();

    _desired.copy(_robotPosition).addScaledVector(_forward, -distance);
    _desired.y = _robotPosition.y + height;

    if (!initialized.current) {
      currentPosition.current.copy(_desired);
      initialized.current = true;
    }

    const alpha = 1 - Math.exp(-smoothness * dt);
    currentPosition.current.lerp(_desired, alpha);
    camera.position.copy(currentPosition.current);

    _lookAt.copy(_robotPosition).addScaledVector(_forward, lookAhead);
    _lookAt.y = _robotPosition.y + lookAtHeight;
    camera.up.set(0, 1, 0);
    camera.lookAt(_lookAt);

    if (camera.fov !== fov || camera.near !== near || camera.far !== far) {
      camera.fov = fov;
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
