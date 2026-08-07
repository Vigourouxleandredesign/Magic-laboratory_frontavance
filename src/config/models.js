import { useGLTF } from "@react-three/drei";

export const LABORATORY = {
  path: "/models/laboratory.glb",
  defaultPosition: [0, 0, 0],
  defaultScale: 1,
};

export const MAGIC_PORTAL = {
  path: "/models/magic_portal.glb",
  defaultPosition: [0.8, -0.15, 0],
  defaultRotationY: -90,
  defaultScale: 0.14,
};

export const WALKING_ROBOT = {
  path: "/models/robot.glb",
  animationName: "Take 001",
  defaultPosition: [0.2, 0, 0],
  defaultScale: 0.01,
  defaultRotationY: -90,
  defaultMoveSpeed: 0.4,
  defaultRotateSpeed: 1,
  defaultCollisionRadius: 0.12,
  defaultCapsuleHeight: 0.1,
  defaultBoundsMargin: 0.03,
  defaultJumpSpeed: 1.2,
  defaultGravity: 4.5,
};

export const THIRD_PERSON_CAMERA = {
  distance: 0.35,
  height: 0.18,
  lookAhead: 0.25,
  lookAtHeight: 0.04,
  smoothness: 8,
  fov: 40,
  near: 0.1,
  far: 2000,
};

useGLTF.preload(LABORATORY.path, true);
useGLTF.preload(MAGIC_PORTAL.path, true);
useGLTF.preload(WALKING_ROBOT.path, true);
