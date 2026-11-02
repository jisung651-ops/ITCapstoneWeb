import { APPLE_TREES, BENCHES, GOAL, TRACK_B, type MapDef } from './mapdefs';
import { seeded } from './World';

// 아바타와 NPC가 통과하지 못하는 고정 물체들. 위에서 본 모양(원/사각형)으로 단순화한다.
export type Collider =
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'box'; x: number; z: number; hw: number; hd: number };

/** 해변 야자수 배치. 그리는 쪽과 충돌 쪽이 같은 값을 쓰도록 한 곳에서 만든다. */
export function beachPalms() {
  const rnd = seeded(21);
  return Array.from({ length: 9 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return { x: side * (22 + rnd() * 10), z: -18 + rnd() * 34, s: 0.9 + rnd() * 0.5, lean: (rnd() - 0.5) * 0.35 };
  });
}

export const BEACH_UMBRELLAS: { x: number; z: number; c: string }[] = [
  { x: -9, z: 10, c: '#E87A5D' },
  { x: 6, z: 13, c: '#5AA9E6' },
  { x: 16, z: 4, c: '#F2B84B' },
  { x: -18, z: 0, c: '#9B7BE0' },
];

export const LIFEGUARD_TOWER: [number, number] = [18, -12];

export function mapColliders(map: MapDef, stands: [number, number][]): Collider[] {
  const list: Collider[] = [];
  const circle = (x: number, z: number, r: number) => list.push({ kind: 'circle', x, z, r });

  // 길잡이와 안내판
  circle(map.guide[0], map.guide[1], 0.8);
  circle(map.guide[0] + 1.4, map.guide[1] - 0.4, 0.35);

  // 포털은 양쪽 기둥만 막고 가운데는 지나가게 둔다
  for (const p of map.portals) {
    const rot = Math.atan2(-p.pos[0], -p.pos[1]);
    const ax = Math.cos(rot);
    const az = -Math.sin(rot);
    for (const side of [-1.7, 1.7]) circle(p.pos[0] + ax * side, p.pos[1] + az * side, 0.55);
  }

  if (map.id === 'plaza') {
    circle(0, 0, 3.4);
    for (const b of BENCHES) {
      const ax = Math.cos(b.rot);
      const az = -Math.sin(b.rot);
      circle(b.x + ax * 0.6, b.z + az * 0.6, 0.55);
      circle(b.x - ax * 0.6, b.z - az * 0.6, 0.55);
    }
    for (const [x, z] of APPLE_TREES) circle(x, z, 0.65);
    for (const [x, z] of stands) circle(x, z, 1.25);
  }

  if (map.id === 'race') {
    if (map.gate) circle(map.gate[0], map.gate[1], 0.5);
    // 출발 아치 기둥
    circle(0, TRACK_B * 0.7, 0.3);
    circle(0, TRACK_B * 1.16, 0.3);
    // 관람석 (3단)
    for (let row = 0; row < 3; row++) list.push({ kind: 'box', x: 0, z: -26 - row * 1.8, hw: 20, hd: 1.0 });
  }

  if (map.id === 'beach') {
    for (const p of beachPalms()) circle(p.x, p.z, 0.5 * p.s);
    for (const u of BEACH_UMBRELLAS) circle(u.x, u.z, 0.4);
    if (map.castle) circle(map.castle[0], map.castle[1], 2.1);
    if (map.merchant) {
      circle(map.merchant[0], map.merchant[1], 0.9);
      list.push({ kind: 'box', x: map.merchant[0], z: map.merchant[1] - 1.7, hw: 1.5, hd: 0.6 });
    }
    if (map.merchant) circle(map.merchant[0], map.merchant[1], 1.4);
    list.push({ kind: 'box', x: LIFEGUARD_TOWER[0], z: LIFEGUARD_TOWER[1], hw: 1.2, hd: 1.2 });
    for (const x of [-GOAL.halfWidth, GOAL.halfWidth]) circle(GOAL.x + x, GOAL.z, 0.3);
  }

  return list;
}

/** 위치가 물체와 겹치면 밖으로 밀어낸다. radius는 움직이는 쪽(아바타/NPC)의 반지름이다. */
export function resolveCollisions(pos: { x: number; z: number }, colliders: Collider[], radius: number) {
  // 두 번 돌려서 물체가 붙어 있는 곳에서도 안쪽으로 파고들지 않게 한다
  for (let pass = 0; pass < 2; pass++) {
    for (const c of colliders) {
      if (c.kind === 'circle') {
        const dx = pos.x - c.x;
        const dz = pos.z - c.z;
        const d = Math.hypot(dx, dz);
        const min = c.r + radius;
        if (d < min) {
          const nx = d > 0.0001 ? dx / d : 0;
          const nz = d > 0.0001 ? dz / d : 1;
          pos.x = c.x + nx * min;
          pos.z = c.z + nz * min;
        }
      } else {
        const cx = Math.max(c.x - c.hw, Math.min(c.x + c.hw, pos.x));
        const cz = Math.max(c.z - c.hd, Math.min(c.z + c.hd, pos.z));
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const d = Math.hypot(dx, dz);
        if (d < radius) {
          if (d > 0.0001) {
            pos.x = cx + (dx / d) * radius;
            pos.z = cz + (dz / d) * radius;
          } else {
            // 사각형 안쪽에 들어와 버렸다면 가장 가까운 가장자리로 내보낸다
            const left = pos.x - (c.x - c.hw);
            const right = c.x + c.hw - pos.x;
            const top = pos.z - (c.z - c.hd);
            const bottom = c.z + c.hd - pos.z;
            const m = Math.min(left, right, top, bottom);
            if (m === left) pos.x = c.x - c.hw - radius;
            else if (m === right) pos.x = c.x + c.hw + radius;
            else if (m === top) pos.z = c.z - c.hd - radius;
            else pos.z = c.z + c.hd + radius;
          }
        }
      }
    }
  }
}
