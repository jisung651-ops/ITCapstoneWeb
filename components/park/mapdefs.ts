import type { NpcKind } from './Animals';

export type MapId = 'plaza' | 'race' | 'beach';

export interface WanderArea {
  cx: number;
  cz: number;
  rMin: number;
  rMax: number;
}

export interface MapDef {
  id: MapId;
  name: string;
  emoji: string;
  /** 플레이어가 돌아다닐 수 있는 반경 */
  radius: number;
  sky: string;
  fog: string;
  spawn: [number, number];
  /** 카메라 [높이, 뒤로 물러나는 거리, 앞쪽을 더 보는 거리] */
  cam: [number, number, number];
  /** 다른 맵에서 들어왔을 때 시작 위치 (포털 바로 앞) */
  spawnFrom: Partial<Record<MapId, [number, number]>>;
  portals: { to: MapId; pos: [number, number]; label: string; color: string }[];
  guide: [number, number];
  /** 레이스 출발 신호기 위치 (레이싱 맵 전용) */
  gate?: [number, number];
  wander: WanderArea;
  npcs: { kind: NpcKind; start: [number, number] }[];
  /** 모래성 위치 (해변 전용) */
  castle?: [number, number];
  /** 크레딧 교환 상인 위치 (해변 전용) */
  merchant?: [number, number];
}

/** 광장의 의자. rot은 앉았을 때 바라보는 방향이다. */
export const BENCHES = [
  { x: -7, z: 4, rot: Math.PI / 2 },
  { x: 7, z: 4, rot: -Math.PI / 2 },
  { x: 0, z: 8, rot: Math.PI },
];

/** 광장의 사과나무. 흔들면 사과가 떨어진다. */
export const APPLE_TREES: [number, number][] = [
  [-24, -12],
  [24, -12],
  [-12, -25],
  [12, -25],
  [0, -28],
];

/** 해변의 축구 골대 중심 (북쪽을 향해 차 넣는다) */
export const GOAL = { x: 0, z: -17.5, halfWidth: 3.2 };

export const MAPS: Record<MapId, MapDef> = {
  plaza: {
    id: 'plaza',
    name: '마을 광장',
    emoji: '🏡',
    radius: 31,
    sky: '#BFE3F5',
    fog: '#EAF4FA',
    spawn: [0, 17],
    cam: [9, 11, 0],
    spawnFrom: { race: [-19, 13], beach: [19, 13] },
    portals: [
      { to: 'race', pos: [-24, 12], label: '🏁 펫 레이싱', color: '#E87A5D' },
      { to: 'beach', pos: [24, 12], label: '🏖️ 해변', color: '#3FB5D9' },
    ],
    guide: [-5, 15],
    wander: { cx: 0, cz: 0, rMin: 5, rMax: 28 },
    npcs: [
      { kind: 'dog', start: [-12, 6] },
      { kind: 'cat', start: [12, 8] },
      { kind: 'rabbit', start: [-6, -10] },
      { kind: 'dog', start: [8, -12] },
      { kind: 'cat', start: [-16, -4] },
      { kind: 'rabbit', start: [17, -2] },
      { kind: 'fox', start: [0, 24] },
    ],
  },
  race: {
    id: 'race',
    name: '펫 레이싱 서킷',
    emoji: '🏁',
    radius: 36,
    sky: '#CFE8FF',
    fog: '#EEF6FF',
    spawn: [0, 27],
    cam: [17, 17, 7],
    spawnFrom: { plaza: [-10, 27] },
    portals: [{ to: 'plaza', pos: [-15, 31], label: '🏡 광장으로', color: '#6FB86A' }],
    guide: [6, 27],
    gate: [-8, 21],
    wander: { cx: 0, cz: 27, rMin: 0, rMax: 8 },
    npcs: [
      { kind: 'dog', start: [10, 28] },
      { kind: 'cat', start: [-4, 30] },
      { kind: 'rabbit', start: [16, 25] },
    ],
  },
  beach: {
    id: 'beach',
    name: '해변',
    emoji: '🏖️',
    radius: 30,
    sky: '#8ED6F5',
    fog: '#D9F0FA',
    spawn: [0, 22],
    cam: [14, 14, 6],
    spawnFrom: { plaza: [10, 21] },
    portals: [{ to: 'plaza', pos: [13, 25], label: '🏡 광장으로', color: '#6FB86A' }],
    guide: [-5, 20],
    castle: [-10, -6],
    merchant: [11, 16],
    wander: { cx: 0, cz: 2, rMin: 4, rMax: 24 },
    npcs: [
      { kind: 'dog', start: [-12, 6] },
      { kind: 'cat', start: [10, 4] },
      { kind: 'rabbit', start: [-4, -8] },
      { kind: 'dog', start: [14, -10] },
      { kind: 'cat', start: [-18, -6] },
    ],
  },
};

/** 레이싱 트랙 크기 (타원의 반지름) */
export const TRACK_A = 24;
export const TRACK_B = 16;

export const MAP_ORDER: MapId[] = ['plaza', 'race', 'beach'];
/** 해변에 동시에 놓이는 조개 수와, 주운 조개가 다시 나타나기까지 걸리는 시간 */
export const SHELL_SLOTS = 8;
export const SHELL_RESPAWN_MS = 45000;
/** 잡은 게가 다시 나타나기까지 걸리는 시간(초) */
export const CRAB_RESPAWN_S = 10;
