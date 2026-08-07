import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import { CapsuleCollider, RigidBody, useRapier } from "@react-three/rapier";
import { useAppControls } from "../hooks/useAppControls";
import * as THREE from "three";
import { WALKING_ROBOT } from "../config/models";
import { LAB_WALK_Y, ROBOT_SPAWN_CLEARANCE } from "../config/labColliders";

const _moveDirection = new THREE.Vector3();

const KEY_BINDINGS = {
  forward: ["z", "Z", "ArrowUp"],
  backward: ["s", "S", "ArrowDown"],
  rotateLeft: ["q", "Q"],
  rotateRight: ["d", "D"],
  jump: [" ", "Spacebar"],
};

function createKeyState() {
  return {
    forward: false,
    backward: false,
    rotateLeft: false,
    rotateRight: false,
    jump: false,
  };
}

function applyKey(keys, key, pressed) {
  if (KEY_BINDINGS.forward.includes(key)) keys.forward = pressed;
  if (KEY_BINDINGS.backward.includes(key)) keys.backward = pressed;
  if (KEY_BINDINGS.rotateLeft.includes(key)) keys.rotateLeft = pressed;
  if (KEY_BINDINGS.rotateRight.includes(key)) keys.rotateRight = pressed;
  if (KEY_BINDINGS.jump.includes(key) || key === "Space") keys.jump = pressed;
}

export default function WalkingRobot({
  name = "Robot",
  robotRef,
  interactionLockedRef,
}) {
  const bodyRef = useRef();
  const visualRef = useRef();
  const keys = useRef(createKeyState());
  const grounded = useRef(true);
  const { world, rapier } = useRapier();
  const { scene, animations } = useGLTF(WALKING_ROBOT.path, true);
  const { actions } = useAnimations(animations, visualRef);

  const { scale, moveSpeed, rotateSpeed, collisionRadius, jumpSpeed, capsuleHeight } =
    useAppControls(name, {
      scale: {
        value: WALKING_ROBOT.defaultScale,
        min: 0.01,
        max: 5,
        step: 0.01,
      },
      moveSpeed: {
        value: WALKING_ROBOT.defaultMoveSpeed,
        min: 0.1,
        max: 5,
        step: 0.1,
      },
      rotateSpeed: {
        value: WALKING_ROBOT.defaultRotateSpeed,
        min: 0.5,
        max: 8,
        step: 0.1,
      },
      collisionRadius: {
        value: WALKING_ROBOT.defaultCollisionRadius,
        min: 0.01,
        max: 1,
        step: 0.01,
      },
      capsuleHeight: {
        value: WALKING_ROBOT.defaultCapsuleHeight,
        min: 0.05,
        max: 0.4,
        step: 0.01,
      },
      jumpSpeed: {
        value: WALKING_ROBOT.defaultJumpSpeed,
        min: 0.2,
        max: 5,
        step: 0.1,
      },
    });

  const spawnPosition = useMemo(
    () => [
      WALKING_ROBOT.defaultPosition[0],
      LAB_WALK_Y + ROBOT_SPAWN_CLEARANCE,
      WALKING_ROBOT.defaultPosition[2],
    ],
    [],
  );

  useLayoutEffect(() => {
    if (!visualRef.current) return;
    visualRef.current.rotation.y = THREE.MathUtils.degToRad(
      WALKING_ROBOT.defaultRotationY,
    );
  }, []);

  useEffect(() => {
    const action = actions[WALKING_ROBOT.animationName];
    if (!action) return undefined;

    action.reset().fadeIn(0.2).play();
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.paused = true;

    return () => action.stop();
  }, [actions]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat) return;
      if (
        KEY_BINDINGS.forward.includes(event.key) ||
        KEY_BINDINGS.backward.includes(event.key) ||
        KEY_BINDINGS.rotateLeft.includes(event.key) ||
        KEY_BINDINGS.rotateRight.includes(event.key) ||
        event.key === " " ||
        event.code === "Space"
      ) {
        event.preventDefault();
      }
      applyKey(keys.current, event.key, true);
      if (event.code === "Space") keys.current.jump = true;
    };

    const handleKeyUp = (event) => {
      applyKey(keys.current, event.key, false);
      if (event.code === "Space") keys.current.jump = false;
    };

    const handleBlur = () => {
      keys.current = createKeyState();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    const visual = visualRef.current;
    if (!body || !visual) return;

    const walkAction = actions[WALKING_ROBOT.animationName];

    if (interactionLockedRef?.current) {
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      if (walkAction) walkAction.paused = true;
      return;
    }

    const dt = Math.min(delta, 0.05);
    const { forward, backward, rotateLeft, rotateRight, jump } = keys.current;

    const translation = body.translation();

    // Secours si le robot traverse le sol malgré les colliders
    if (translation.y < LAB_WALK_Y - 0.6) {
      body.setTranslation(
        {
          x: spawnPosition[0],
          y: spawnPosition[1],
          z: spawnPosition[2],
        },
        true,
      );
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    const rayOriginY = translation.y + capsuleHeight + collisionRadius;
    const ray = new rapier.Ray(
      { x: translation.x, y: rayOriginY, z: translation.z },
      { x: 0, y: -1, z: 0 },
    );
    const hit = world.castRay(
      ray,
      capsuleHeight + collisionRadius + 0.12,
      true,
      undefined,
      undefined,
      undefined,
      body,
    );
    grounded.current = hit !== null;

    let linvel = body.linvel();

    const speed = Math.hypot(linvel.x, linvel.z);
    const maxSpeed = moveSpeed * 1.8;
    if (speed > maxSpeed) {
      const s = maxSpeed / speed;
      body.setLinvel(
        { x: linvel.x * s, y: linvel.y, z: linvel.z * s },
        true,
      );
      linvel = body.linvel();
    }

    if (jump && grounded.current) {
      body.setLinvel({ x: linvel.x, y: jumpSpeed, z: linvel.z }, true);
      keys.current.jump = false;
      grounded.current = false;
    }

    if (rotateLeft) visual.rotation.y += rotateSpeed * dt;
    if (rotateRight) visual.rotation.y -= rotateSpeed * dt;

    const move = Number(forward) - Number(backward);

    if (move !== 0) {
      _moveDirection.set(0, 0, move).applyQuaternion(visual.quaternion);
      _moveDirection.y = 0;
      if (_moveDirection.lengthSq() > 0) _moveDirection.normalize();

      body.setLinvel(
        {
          x: _moveDirection.x * moveSpeed,
          y: linvel.y,
          z: _moveDirection.z * moveSpeed,
        },
        true,
      );
    } else if (grounded.current) {
      body.setLinvel({ x: 0, y: linvel.y, z: 0 }, true);
    }

    if (walkAction) {
      walkAction.paused = move === 0 || !grounded.current;
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      position={spawnPosition}
      colliders={false}
      enabledRotations={[false, false, false]}
      canSleep={false}
      linearDamping={2.5}
      angularDamping={1}
      friction={0.85}
      restitution={0}
    >
      <CapsuleCollider
        args={[capsuleHeight, collisionRadius]}
        position={[0, capsuleHeight + collisionRadius, 0]}
      />
      <group
        ref={(node) => {
          visualRef.current = node;
          if (robotRef) {
            if (typeof robotRef === "function") robotRef(node);
            else robotRef.current = node;
          }
        }}
      >
        <primitive object={scene} scale={scale} />
      </group>
    </RigidBody>
  );
}
