import { useEffect, useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useControls } from "leva";
import * as THREE from "three";
import { WALKING_ROBOT } from "../config/models";
import { resolveRobotMovement } from "../utils/robotCollision";

const _moveDirection = new THREE.Vector3();
const _from = new THREE.Vector3();
const _to = new THREE.Vector3();

const GROUND_Y = WALKING_ROBOT.defaultPosition[1];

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
  collisionRef,
  interactionLockedRef,
}) {
  const group = useRef();
  const keys = useRef(createKeyState());
  const velocityY = useRef(0);
  const grounded = useRef(true);
  const { scene, animations } = useGLTF(WALKING_ROBOT.path, true);
  const { actions } = useAnimations(animations, group);

  const { scale, moveSpeed, rotateSpeed, collisionRadius, jumpSpeed, gravity } =
    useControls(name, {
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
      jumpSpeed: {
        value: WALKING_ROBOT.defaultJumpSpeed,
        min: 0.2,
        max: 5,
        step: 0.1,
      },
      gravity: {
        value: WALKING_ROBOT.defaultGravity,
        min: 1,
        max: 20,
        step: 0.5,
      },
    });

  useLayoutEffect(() => {
    if (!group.current) return;

    group.current.position.set(...WALKING_ROBOT.defaultPosition);
    group.current.rotation.y = THREE.MathUtils.degToRad(
      WALKING_ROBOT.defaultRotationY,
    );
    velocityY.current = 0;
    grounded.current = true;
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
    const robot = group.current;
    if (!robot) return;

    if (interactionLockedRef?.current) {
      const walkAction = actions[WALKING_ROBOT.animationName];
      if (walkAction) walkAction.paused = true;
      return;
    }

    const dt = Math.min(delta, 0.05);
    const { forward, backward, rotateLeft, rotateRight, jump } = keys.current;
    const walkAction = actions[WALKING_ROBOT.animationName];

    if (jump && grounded.current) {
      velocityY.current = jumpSpeed;
      grounded.current = false;
      keys.current.jump = false;
    }

    if (!grounded.current || velocityY.current !== 0) {
      velocityY.current -= gravity * dt;
      robot.position.y += velocityY.current * dt;

      if (robot.position.y <= GROUND_Y) {
        robot.position.y = GROUND_Y;
        velocityY.current = 0;
        grounded.current = true;
      }
    }

    if (rotateLeft) robot.rotation.y += rotateSpeed * dt;
    if (rotateRight) robot.rotation.y -= rotateSpeed * dt;

    const move = Number(forward) - Number(backward);
    if (move !== 0) {
      _from.copy(robot.position);
      _moveDirection.set(0, 0, move).applyQuaternion(robot.quaternion);
      _moveDirection.y = 0;
      if (_moveDirection.lengthSq() > 0) _moveDirection.normalize();

      _to.copy(_from).addScaledVector(_moveDirection, moveSpeed * dt);

      const resolved = resolveRobotMovement(
        collisionRef?.current,
        _from,
        _to,
        collisionRadius,
      );
      robot.position.x = resolved.x;
      robot.position.z = resolved.z;
      // Conserve Y (saut) — resolveRobotMovement ne doit pas le ramener au sol
    }

    if (walkAction) {
      walkAction.paused = move === 0 || !grounded.current;
    }
  });

  return (
    <group
      ref={(node) => {
        group.current = node;
        if (robotRef) {
          if (typeof robotRef === "function") robotRef(node);
          else robotRef.current = node;
        }
      }}
    >
      <primitive object={scene} scale={scale} />
    </group>
  );
}
