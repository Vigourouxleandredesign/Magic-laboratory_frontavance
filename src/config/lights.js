export const DEFAULT_LIGHT = {
  ambientIntensity: 0,
  hemisphereIntensity: 1,
  skyColor: "#856625",
  groundColor: "#666688",
  directionalIntensity: 2.4,
  directionalPosition: [10, 20, 10],
  environmentPreset: "apartment",
  environmentIntensity: 0.8,
};

const FLAME_SETTINGS = {
  intensity: 0.5,
  color: "#ff9500",
  distance: 2.5,
  decay: 1.1,
  flicker: true,
  flickerSpeed: 8,
  flickerAmount: 0.2,
  coreVisible: true,
  coreSize: 0.01,
};

export const DEFAULT_FLAME = {
  position: [0.32, 0, 0.47],
  ...FLAME_SETTINGS,
};

export const FLAME_INSTANCES = [
  {
    name: "Flamme",
    position: [0.32, 0, 0.47],
    ...FLAME_SETTINGS,
    coreVisible: false,
    castShadow: true,
  },
  {
    name: "Flamme 2",
    position: [0.37, -0.04, 0.39],
    ...FLAME_SETTINGS,
    coreVisible: false,
    castShadow: false,
  },
  {
    name: "Flamme 4",
    position: [0.68, -0.06, -0.08],
    ...FLAME_SETTINGS,
    coreVisible: false,
    castShadow: false,
  },
  {
    name: "Flamme 5",
    position: [0.39, 0.16, -0.8],
    ...FLAME_SETTINGS,
    intensity: 1.5,
    coreVisible: false,
    castShadow: true,
  },
  {
    name: "Flamme 6",
    position: [-0.46, 0.13, -0.08],
    ...FLAME_SETTINGS,
    intensity: 1.5,
    coreVisible: false,
    castShadow: true,
  },
  {
    name: "Flamme 7",
    position: [0.02, 0.18, 0.65],
    ...FLAME_SETTINGS,
    intensity: 1.5,
    coreVisible: false,
    castShadow: false,
  },
  {
    name: "Flamme 8",
    position: [-0.66, 0.2, 0],
    ...FLAME_SETTINGS,
    intensity: 1.5,
    coreVisible: false,
    castShadow: true,
  },
  {
    name: "Flamme 9",
    position: [-0.74, -0.12, 0.48],
    ...FLAME_SETTINGS,
    intensity: 1.5,
    coreVisible: false,
    castShadow: false,
  },
];
