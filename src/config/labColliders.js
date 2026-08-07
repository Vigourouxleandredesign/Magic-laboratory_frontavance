import { folder } from "leva";

/** Surface de marche visuelle du GLB */
export const LAB_WALK_Y = -0.25;

/** Décalage vertical au spawn pour éviter le chevauchement avec le sol */
export const ROBOT_SPAWN_CLEARANCE = 0.08;

export const DEFAULT_FLOOR = {
  position: [0, -0.27, 0],
  halfExtents: [0.85, 0.02, 0.75],
};

/** Murs calibrés via Leva */
export const DEFAULT_WALLS = [
  {
    id: "north",
    label: "Mur Nord (+Z)",
    enabled: true,
    position: [0, 0.05, 0.78],
    halfExtents: [0.78, 0.38, 0.05],
  },
  {
    id: "south",
    label: "Mur Sud (-Z)",
    enabled: true,
    position: [0, 0.05, -0.94],
    halfExtents: [0.78, 0.38, 0.05],
  },
  {
    id: "east",
    label: "Mur Est (+X)",
    enabled: true,
    position: [1, 0.05, -0.15],
    halfExtents: [0.05, 0.38, 0.75],
  },
  {
    id: "west",
    label: "Mur Ouest (-X)",
    enabled: true,
    position: [-0.8, 0.05, 0],
    halfExtents: [0.05, 0.38, 0.75],
  },
];

/** Box colliders objets — calibrés via Leva */
export const DEFAULT_OBJECTS = [
  {
    id: "obj1",
    label: "Objet 1 (bureau)",
    enabled: true,
    position: [0.32, -0.2, 0.48],
    halfExtents: [0.35, 0.15, 0.25],
  },
  {
    id: "obj2",
    label: "Objet 2 (trône)",
    enabled: true,
    position: [0.74, -0.15, -0.25],
    halfExtents: [0.2, 0.2, 0.2],
  },
  {
    id: "obj3",
    label: "Objet 3 (personnage)",
    enabled: true,
    position: [-0.68, -0.1, 0.57],
    halfExtents: [0.16, 0.25, 0.16],
  },
  {
    id: "obj4",
    label: "Objet 4 (armoire + globe)",
    enabled: true,
    position: [-0.6, 0, -0.54],
    halfExtents: [0.35, 0.35, 0.55],
  },
];

function controlKey(prefix, id, field) {
  return `${prefix}_${id}_${field}`;
}

export function buildColliderLevaSchema(items, prefix) {
  const schema = {};

  for (const item of items) {
    schema[item.label] = folder({
      [controlKey(prefix, item.id, "enabled")]: {
        value: item.enabled ?? true,
        label: "actif",
      },
      [controlKey(prefix, item.id, "position")]: {
        value: item.position,
        step: 0.01,
        label: "position",
      },
      [controlKey(prefix, item.id, "halfExtents")]: {
        value: item.halfExtents,
        step: 0.01,
        label: "demi-tailles XYZ",
      },
    });
  }

  return schema;
}

export function readColliderFromControls(controls, item, prefix) {
  return {
    id: item.id,
    enabled: controls[controlKey(prefix, item.id, "enabled")],
    position: controls[controlKey(prefix, item.id, "position")],
    halfExtents: controls[controlKey(prefix, item.id, "halfExtents")],
  };
}

export { controlKey as wallControlKey };
