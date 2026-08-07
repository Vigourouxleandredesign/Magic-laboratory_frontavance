import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { folder, useControls } from "leva";
import { LEVA_ENABLED, levaPanelOptions } from "../config/leva";
import {
  buildColliderLevaSchema,
  DEFAULT_FLOOR,
  DEFAULT_OBJECTS,
  DEFAULT_WALLS,
  readColliderFromControls,
} from "../config/labColliders";

function StaticColliders() {
  const items = [...DEFAULT_WALLS, ...DEFAULT_OBJECTS];

  return (
    <>
      <CuboidCollider
        args={DEFAULT_FLOOR.halfExtents}
        position={DEFAULT_FLOOR.position}
      />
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
    </>
  );
}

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

function LevaColliders() {
  const controls = useControls(
    "Collisions",
    {
      showDebug: { value: false, label: "Afficher cubes debug" },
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
    },
    { collapsed: false, ...levaPanelOptions },
  );

  const walls = DEFAULT_WALLS.map((wall) =>
    readColliderFromControls(controls, wall, "wall"),
  );
  const objects = DEFAULT_OBJECTS.map((obj) =>
    readColliderFromControls(controls, obj, "obj"),
  );

  return (
    <>
      <CuboidCollider
        args={controls.floorHalfExtents}
        position={controls.floorPosition}
      />

      {walls.map(
        (wall) =>
          wall.enabled && (
            <CuboidCollider
              key={wall.id}
              args={wall.halfExtents}
              position={wall.position}
            />
          ),
      )}

      {objects.map(
        (obj) =>
          obj.enabled && (
            <CuboidCollider
              key={obj.id}
              args={obj.halfExtents}
              position={obj.position}
            />
          ),
      )}

      {controls.showDebug && (
        <group>
          <DebugBox
            position={controls.floorPosition}
            halfExtents={controls.floorHalfExtents}
            color="#44ff88"
          />
          {walls.map(
            (wall) =>
              wall.enabled && (
                <DebugBox
                  key={`debug-${wall.id}`}
                  position={wall.position}
                  halfExtents={wall.halfExtents}
                />
              ),
          )}
          {objects.map(
            (obj) =>
              obj.enabled && (
                <DebugBox
                  key={`debug-${obj.id}`}
                  position={obj.position}
                  halfExtents={obj.halfExtents}
                  color="#ffaa44"
                />
              ),
          )}
        </group>
      )}
    </>
  );
}

export default function LabPhysics({ position = [0, 0, 0], scale = 1 }) {
  return (
    <RigidBody
      type="fixed"
      position={position}
      scale={scale}
      colliders={false}
      friction={0.85}
    >
      {LEVA_ENABLED ? <LevaColliders /> : <StaticColliders />}
    </RigidBody>
  );
}
