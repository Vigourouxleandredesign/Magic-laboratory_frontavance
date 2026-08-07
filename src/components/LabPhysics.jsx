import { useMemo } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { folder, useControls } from "leva";
import {
  buildColliderLevaSchema,
  DEFAULT_FLOOR,
  DEFAULT_OBJECTS,
  DEFAULT_WALLS,
  readColliderFromControls,
} from "../config/labColliders";

function DebugBox({ position, halfExtents, color = "#00ffff" }) {
  return (
    <mesh position={position}>
      <boxGeometry
        args={[
          halfExtents[0] * 2,
          halfExtents[1] * 2,
          halfExtents[2] * 2,
        ]}
      />
      <meshBasicMaterial color={color} wireframe transparent opacity={0.85} />
    </mesh>
  );
}

function ColliderBoxes({ items, showDebug, debugColor }) {
  return (
    <>
      {items.map(
        (item) =>
          item.enabled && (
            <CuboidCollider
              key={item.id}
              args={item.halfExtents}
              position={item.position}
            />
          ),
      )}

      {showDebug &&
        items.map(
          (item) =>
            item.enabled && (
              <DebugBox
                key={`debug-${item.id}`}
                position={item.position}
                halfExtents={item.halfExtents}
                color={debugColor}
              />
            ),
        )}
    </>
  );
}

export default function LabPhysics({ position = [0, 0, 0], scale = 1 }) {
  const levaSchema = useMemo(
    () => ({
      showDebug: { value: true, label: "Afficher cubes debug" },
      Sol: folder({
        floorPosition: {
          value: DEFAULT_FLOOR.position,
          step: 0.01,
          label: "position",
        },
        floorHalfExtents: {
          value: DEFAULT_FLOOR.halfExtents,
          step: 0.01,
          label: "demi-tailles XYZ",
        },
      }),
      ...buildColliderLevaSchema(DEFAULT_WALLS, "wall"),
      Objets: folder(buildColliderLevaSchema(DEFAULT_OBJECTS, "obj")),
    }),
    [],
  );

  const controls = useControls("Collisions", levaSchema, { collapsed: false });

  const walls = DEFAULT_WALLS.map((wall) =>
    readColliderFromControls(controls, wall, "wall"),
  );
  const objects = DEFAULT_OBJECTS.map((obj) =>
    readColliderFromControls(controls, obj, "obj"),
  );

  return (
    <RigidBody
      type="fixed"
      position={position}
      scale={scale}
      colliders={false}
      friction={0.85}
    >
      <CuboidCollider
        args={controls.floorHalfExtents}
        position={controls.floorPosition}
      />

      <ColliderBoxes items={walls} showDebug={controls.showDebug} debugColor="#00ffff" />
      <ColliderBoxes items={objects} showDebug={controls.showDebug} debugColor="#ffaa44" />

      {controls.showDebug && (
        <DebugBox
          position={controls.floorPosition}
          halfExtents={controls.floorHalfExtents}
          color="#44ff88"
        />
      )}
    </RigidBody>
  );
}
