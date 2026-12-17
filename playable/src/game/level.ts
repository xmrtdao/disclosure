export const PLAYER_R = 0.42;

export type Aabb = { minX: number; maxX: number; minZ: number; maxZ: number };

/** Solid bounds. Player center is pushed outside by PLAYER_R. */
export const WALLS: Aabb[] = [
  { minX: -30, maxX: -16.2, minZ: -20, maxZ: 22 },
  { minX: 16.2, maxX: 30, minZ: -20, maxZ: 22 },
  { minX: -30, maxX: 30, minZ: 15.2, maxZ: 24 },
  { minX: -30, maxX: 30, minZ: -22, maxZ: -11.6 },
];

export const BLOCKS: Aabb[] = [
  { minX: 4.2, maxX: 7.4, minZ: 5.2, maxZ: 7.2 },
  { minX: -7.6, maxX: -4.4, minZ: -7.2, maxZ: -5.4 },
  { minX: -2.2, maxX: 2.2, minZ: 7.2, maxZ: 9.0 },
  { minX: 10.2, maxX: 13.4, minZ: -5.6, maxZ: -3.2 },
  { minX: -13.6, maxX: -10.4, minZ: 0.6, maxZ: 3.2 },
];

export const PILLARS: { x: number; z: number; r: number }[] = [{ x: 0, z: -2, r: 1.35 }];

export type FragmentId = "seal" | "pulse" | "echo" | "glyph" | "sample" | "shard";

export const FRAGMENTS: { id: FragmentId; x: number; z: number }[] = [
  { id: "seal", x: 5.8, z: 3.8 },
  { id: "pulse", x: 2.6, z: -2 },
  { id: "echo", x: 0, z: -9.8 },
  { id: "glyph", x: 11.6, z: -1 },
  { id: "sample", x: -11.8, z: -1.6 },
  { id: "shard", x: 0, z: 12.2 },
];

export type LogId = "nav" | "bow" | "aft";

export const TERMINALS: { id: LogId; x: number; z: number }[] = [
  { id: "nav", x: 8.6, z: 6.2 },
  { id: "bow", x: -8.8, z: -8.4 },
  { id: "aft", x: 3.6, z: 8.0 },
];

export const DRONE_ROUTES: { cx: number; cz: number; radius: number; speed: number; phase: number; dir: 1 | -1 }[] = [
  { cx: 0, cz: -7, radius: 2.8, speed: 0.85, phase: 0.4, dir: 1 },
  { cx: 10, cz: 1.6, radius: 2.5, speed: 0.95, phase: 1.2, dir: -1 },
  { cx: -8, cz: 6.6, radius: 2.3, speed: 0.9, phase: 2.1, dir: 1 },
  { cx: 0, cz: 12, radius: 2.15, speed: 1.25, phase: 0.2, dir: -1 },
];

export const SPAWN = { x: 0, z: 5.2 };
