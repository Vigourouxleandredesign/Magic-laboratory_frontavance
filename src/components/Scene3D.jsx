import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { folder, Leva } from "leva";
import { LABORATORY, MAGIC_PORTAL, THIRD_PERSON_CAMERA, WALKING_ROBOT } from "../config/models";
import { LEVA_ENABLED } from "../config/leva";
import { useAppControls } from "../hooks/useAppControls";
import { DEFAULT_LIGHT, FLAME_INSTANCES } from "../config/lights";
import Model from "./Model";
import FlameLight from "./FlameLight";
import WalkingRobot from "./WalkingRobot";
import ThirdPersonCamera from "./ThirdPersonCamera";
import LabPhysics from "./LabPhysics";
import InteractionSystem from "./InteractionSystem";
import InteractionOverlay from "./InteractionOverlay";
import PostProcessing from "./PostProcessing";
import Loader from "./Loader";

const ENVIRONMENT_PRESETS = [
  "apartment",
  "city",
  "dawn",
  "forest",
  "lobby",
  "night",
  "park",
  "studio",
  "sunset",
  "warehouse",
];

function Experience({ robotRef, onNearbyChange, interactionLockedRef, gravity }) {
  const controlsSchema = useMemo(
    () => ({
      Scène: folder({
        backgroundColor: { value: "#1a1a2e" },
      }),
      Lumière: folder({
        ambientIntensity: {
          value: DEFAULT_LIGHT.ambientIntensity,
          min: 0,
          max: 5,
          step: 0.1,
        },
        hemisphereIntensity: {
          value: DEFAULT_LIGHT.hemisphereIntensity,
          min: 0,
          max: 5,
          step: 0.1,
        },
        skyColor: { value: DEFAULT_LIGHT.skyColor },
        groundColor: { value: DEFAULT_LIGHT.groundColor },
        directionalIntensity: {
          value: DEFAULT_LIGHT.directionalIntensity,
          min: 0,
          max: 8,
          step: 0.1,
        },
        directionalPosition: {
          value: DEFAULT_LIGHT.directionalPosition,
          step: 1,
        },
        environmentPreset: {
          options: ENVIRONMENT_PRESETS,
          value: DEFAULT_LIGHT.environmentPreset,
        },
        environmentIntensity: {
          value: DEFAULT_LIGHT.environmentIntensity,
          min: 0,
          max: 3,
          step: 0.1,
        },
      }),
      Laboratoire: folder({
        labPosition: { value: LABORATORY.defaultPosition, step: 0.1 },
        labScale: {
          value: LABORATORY.defaultScale,
          min: 0.01,
          max: 5,
          step: 0.01,
        },
      }),
      Portail: folder({
        portalPosition: { value: MAGIC_PORTAL.defaultPosition, step: 0.01 },
        portalRotationY: {
          value: MAGIC_PORTAL.defaultRotationY,
          min: -180,
          max: 180,
          step: 1,
        },
        portalScale: {
          value: MAGIC_PORTAL.defaultScale,
          min: 0.01,
          max: 5,
          step: 0.01,
        },
      }),
    }),
    [],
  );

  const {
    backgroundColor,
    ambientIntensity,
    hemisphereIntensity,
    skyColor,
    groundColor,
    directionalIntensity,
    directionalPosition,
    environmentPreset,
    environmentIntensity,
    labPosition,
    labScale,
    portalPosition,
    portalRotationY,
    portalScale,
  } = useAppControls(controlsSchema);

  return (
    <>
      <ThirdPersonCamera target={robotRef} />

      <color attach="background" args={[backgroundColor]} />

      <ambientLight intensity={ambientIntensity} />
      <hemisphereLight
        intensity={hemisphereIntensity}
        color={skyColor}
        groundColor={groundColor}
      />
      <directionalLight
        position={directionalPosition}
        intensity={directionalIntensity}
        castShadow
      />

      <Environment
        preset={environmentPreset}
        environmentIntensity={environmentIntensity}
      />

      {FLAME_INSTANCES.map((flame) => (
        <FlameLight
          key={flame.name}
          name={flame.name}
          defaults={flame}
          castShadow={flame.castShadow === true}
        />
      ))}

      <Physics gravity={[0, -gravity, 0]} timeStep="vary" interpolate>
        <Model
          path={LABORATORY.path}
          position={labPosition}
          scale={labScale}
          clone={false}
        />

        <LabPhysics position={labPosition} scale={labScale} />

        <WalkingRobot
          name="Robot"
          robotRef={robotRef}
          interactionLockedRef={interactionLockedRef}
        />
      </Physics>

      <Model
        path={MAGIC_PORTAL.path}
        position={portalPosition}
        rotationY={portalRotationY}
        scale={portalScale}
      />

      <InteractionSystem
        robotRef={robotRef}
        onNearbyChange={onNearbyChange}
      />

      <PostProcessing />
    </>
  );
}

export default function Scene3D() {
  const robotRef = useRef();
  const interactionLockedRef = useRef(false);
  const [nearby, setNearby] = useState(null);
  const [active, setActive] = useState(null);

  const { gravity } = useAppControls("Physique", {
    gravity: {
      value: WALKING_ROBOT.defaultGravity,
      min: 1,
      max: 20,
      step: 0.5,
    },
  });

  const handleNearbyChange = useCallback((point) => {
    setNearby(point);
  }, []);

  const handleOpen = useCallback((point) => {
    setActive(point);
    interactionLockedRef.current = true;
  }, []);

  const handleClose = useCallback(() => {
    setActive(null);
    interactionLockedRef.current = false;
  }, []);

  return (
    <>
      <Leva
        hidden={!LEVA_ENABLED}
        collapsed={false}
        titleBar={{
          title: "Scène 3D",
          drag: true,
          filter: true,
        }}
      />
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          fov: THIRD_PERSON_CAMERA.fov,
          near: THIRD_PERSON_CAMERA.near,
          far: THIRD_PERSON_CAMERA.far,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <Suspense fallback={<Loader />}>
          <Experience
            robotRef={robotRef}
            onNearbyChange={handleNearbyChange}
            interactionLockedRef={interactionLockedRef}
            gravity={gravity}
          />
        </Suspense>
      </Canvas>

      <InteractionOverlay
        nearby={nearby}
        active={active}
        onOpen={handleOpen}
        onClose={handleClose}
      />
    </>
  );
}
