'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Path, Shape, type Group, type Mesh } from 'three';
import { AnimalBody, NPC_STYLE, type NpcKind } from './Animals';
import { Label } from './Label';
import { seeded } from './World';
import { soundEffects } from '@/lib/audio';
import { controls, world } from './controls';
import { SHELL_RESPAWN_MS, SHELL_SLOTS, TRACK_A, TRACK_B } from './mapdefs';
import { BEACH_UMBRELLAS, LIFEGUARD_TOWER, beachPalms } from './colliders';

// ─────────────────────────────────────────────
// 포털 — 다른 맵으로 가는 문
// ─────────────────────────────────────────────
export function Portal({ pos, label, color }: { pos: [number, number]; label: string; color: string }) {
  const swirl = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (swirl.current) swirl.current.rotation.z += dt * 1.2;
  });
  // 광장 중앙을 바라보게 세운다
  const rotY = Math.atan2(-pos[0], -pos[1]);
  return (
    <group position={[pos[0], 0, pos[1]]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 2.1, 0]} castShadow>
        <torusGeometry args={[1.7, 0.22, 12, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={swirl} position={[0, 2.1, 0]}>
        <circleGeometry args={[1.5, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 2.1, 0.01]}>
        <ringGeometry args={[0.5, 0.9, 6]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.5} />
      </mesh>
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} position={[x, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.5, 0.6, 12]} />
          <meshStandardMaterial color="#E9D8BE" />
        </mesh>
      ))}
      <Label position={[0, 4.6, 0]} text={label} bg="#FFFFFF" size={0.55} />
    </group>
  );
}

// ─────────────────────────────────────────────
// 펫 레이싱 서킷
// ─────────────────────────────────────────────
export { TRACK_A, TRACK_B };
const LANES = [1.04, 0.97, 0.9, 0.83];

export const RACERS: { id: number; name: string; kind: NpcKind }[] = [
  { id: 0, name: '번개', kind: 'dog' },
  { id: 1, name: '나비', kind: 'cat' },
  { id: 2, name: '깡총이', kind: 'rabbit' },
  { id: 3, name: '불꽃', kind: 'fox' },
];

function laneScale(lane: number) {
  const l = Math.max(0, Math.min(LANES.length - 1, lane));
  const i = Math.floor(l);
  const a = LANES[i];
  const b = LANES[Math.min(i + 1, LANES.length - 1)];
  return a + (b - a) * (l - i);
}

/** laps만큼 달린 레인 위의 위치. 출발선은 관람석 쪽(남쪽)이고 오른쪽(+x)으로 달린다. lane은 소수도 된다. */
function racerPos(laps: number, lane: number) {
  const th = Math.PI / 2 - Math.PI * 2 * laps;
  const s = laneScale(lane);
  return { x: TRACK_A * s * Math.cos(th), z: TRACK_B * s * Math.sin(th), th, s };
}

function trackShape() {
  const shape = new Shape();
  shape.absellipse(0, 0, TRACK_A * 1.12, TRACK_B * 1.12, 0, Math.PI * 2, false, 0);
  const hole = new Path();
  hole.absellipse(0, 0, TRACK_A * 0.76, TRACK_B * 0.76, 0, Math.PI * 2, true, 0);
  shape.holes.push(hole);
  return shape;
}

export function RaceWorld() {
  const shape = useMemo(() => trackShape(), []);
  const decor = useMemo(() => {
    const rnd = seeded(7);
    const trees = Array.from({ length: 30 }, (_, i) => {
      const a = (i / 30) * Math.PI * 2 + rnd() * 0.2;
      const r = 42 + rnd() * 6;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.9 + rnd() * 0.6 };
    });
    const fans = Array.from({ length: 36 }, (_, i) => ({
      x: -17 + (i % 12) * 3.1 + rnd() * 0.4,
      row: Math.floor(i / 12),
      c: ['#E87A5D', '#F2B84B', '#6FB86A', '#5AA9E6', '#9B7BE0', '#F28CB1'][Math.floor(rnd() * 6)],
    }));
    const flags = Array.from({ length: 14 }, (_, i) => {
      const th = (i / 14) * Math.PI * 2;
      return { x: Math.cos(th) * TRACK_A * 1.17, z: Math.sin(th) * TRACK_B * 1.17, c: i % 2 ? '#E87A5D' : '#FFD166' };
    });
    return { trees, fans, flags };
  }, []);

  const start = racerPos(0, 0);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#86CB6F" />
      </mesh>
      {/* 안쪽 잔디 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[TRACK_A * 0.76, TRACK_B * 0.76, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color="#9ADB7F" />
      </mesh>
      {/* 트랙 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <shapeGeometry args={[shape, 64]} />
        <meshStandardMaterial color="#D9895B" />
      </mesh>
      {/* 출발선(체크무늬) */}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[start.x, 0.05, TRACK_B * 0.76 + 0.45 + i * 0.95]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.9]} />
          <meshStandardMaterial color={i % 2 ? '#FFFFFF' : '#38281F'} />
        </mesh>
      ))}
      {/* 출발 아치 */}
      {[TRACK_B * 0.7, TRACK_B * 1.16].map((z) => (
        <mesh key={z} position={[0, 1.7, z]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 3.4, 10]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      ))}
      <mesh position={[0, 3.3, TRACK_B * 0.93]} castShadow>
        <boxGeometry args={[0.5, 0.6, TRACK_B * 0.5]} />
        <meshStandardMaterial color="#E87A5D" />
      </mesh>
      <Label position={[0, 4.4, TRACK_B * 0.93]} text="🏁 START / FINISH" bg="#FFFFFF" size={0.55} />

      {/* 관람석 */}
      {[0, 1, 2].map((row) => (
        <mesh key={row} position={[0, 0.6 + row * 1.2, -26 - row * 1.8]} castShadow receiveShadow>
          <boxGeometry args={[40, 1.2 + row * 0.0, 2]} />
          <meshStandardMaterial color={row % 2 ? '#E6D3B4' : '#F0E2C8'} />
        </mesh>
      ))}
      {decor.fans.map((f, i) => (
        <mesh key={i} position={[f.x, 1.55 + f.row * 1.2, -26 - f.row * 1.8]}>
          <sphereGeometry args={[0.32, 10, 10]} />
          <meshStandardMaterial color={f.c} />
        </mesh>
      ))}
      {/* 깃발 */}
      {decor.flags.map((f, i) => (
        <group key={i} position={[f.x, 0, f.z]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.4, 6]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.35, 2.1, 0]}>
            <boxGeometry args={[0.7, 0.4, 0.04]} />
            <meshStandardMaterial color={f.c} />
          </mesh>
        </group>
      ))}
      {decor.trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.38, 1.8, 8]} />
            <meshStandardMaterial color="#8B5E3C" />
          </mesh>
          <mesh position={[0, 2.7, 0]} castShadow>
            <icosahedronGeometry args={[1.6, 1]} />
            <meshStandardMaterial color="#5FB760" flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** 출발 신호기 — 신호등 모양 기둥 */
export function RaceGate({ pos, near }: { pos: [number, number]; near: boolean }) {
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.4, 8]} />
        <meshStandardMaterial color="#38281F" />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <boxGeometry args={[0.9, 1.5, 0.5]} />
        <meshStandardMaterial color="#2B2B2B" />
      </mesh>
      {['#FF5A4D', '#FFC83D', '#58D26B'].map((c, i) => (
        <mesh key={c} position={[0, 3.25 - i * 0.45, 0.28]}>
          <sphereGeometry args={[0.17, 12, 12]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.5} />
        </mesh>
      ))}
      <Label position={[0, 4.3, 0]} text="🏁 레이스 시작" bg={near ? '#FFD166' : '#FFFFFF'} size={0.46} />
    </group>
  );
}

// ─────────────────────────────────────────────
// 레이스 — 내가 고른 친구를 직접 조종한다
// ─────────────────────────────────────────────
/** 완주해야 하는 바퀴 수 */
export const LAPS = 2;
/** 1초에 달리는 바퀴 수 (기본 속도) */
const BASE_SPEED = 0.056;

type ObstacleType = 'hurdle' | 'bar';
interface Obstacle {
  /** 한 바퀴 중 위치 (0~1) */
  p: number;
  lane: number;
  type: ObstacleType;
}

// 낮은 허들은 점프로, 높이 걸린 바는 슬라이딩으로 지나간다. 같은 줄에 두 개가 있어도 빈 차선이 남게 만든다.
const OBSTACLES: Obstacle[] = (() => {
  const rnd = seeded(5);
  const list: Obstacle[] = [];
  [0.12, 0.22, 0.32, 0.42, 0.52, 0.62, 0.72, 0.84].forEach((p, i) => {
    const lane = Math.floor(rnd() * LANES.length);
    const type: ObstacleType = i % 2 ? 'bar' : 'hurdle';
    list.push({ p, lane, type });
    if (i % 3 === 1) list.push({ p, lane: (lane + 2) % LANES.length, type });
  });
  return list;
})();

function dirAt(laps: number, lane: number) {
  const { th, s } = racerPos(laps, lane);
  const dx = TRACK_A * s * Math.sin(th);
  const dz = -TRACK_B * s * Math.cos(th);
  const len = Math.hypot(dx, dz) || 1;
  return { dx: dx / len, dz: dz / len };
}

function Obstacles() {
  return (
    <>
      {OBSTACLES.map((o, i) => {
        const { x, z } = racerPos(o.p, o.lane);
        const { dx, dz } = dirAt(o.p, o.lane);
        const rot = Math.atan2(dx, dz);
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
            {o.type === 'hurdle' ? (
              <>
                {[-0.62, 0.62].map((px) => (
                  <mesh key={px} position={[px, 0.3, 0]} castShadow>
                    <cylinderGeometry args={[0.07, 0.07, 0.6, 8]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                ))}
                <mesh position={[0, 0.55, 0]} castShadow>
                  <boxGeometry args={[1.4, 0.16, 0.14]} />
                  <meshStandardMaterial color="#FF8A3D" />
                </mesh>
              </>
            ) : (
              <>
                {[-0.66, 0.66].map((px) => (
                  <mesh key={px} position={[px, 0.95, 0]} castShadow>
                    <cylinderGeometry args={[0.07, 0.07, 1.9, 8]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                ))}
                <mesh position={[0, 1.45, 0]} castShadow>
                  <boxGeometry args={[1.5, 0.3, 0.16]} />
                  <meshStandardMaterial color="#9B7BE0" />
                </mesh>
                <mesh position={[0, 1.45, 0.09]}>
                  <boxGeometry args={[1.5, 0.08, 0.02]} />
                  <meshStandardMaterial color="#FFD166" />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </>
  );
}

export interface RaceResult {
  /** 순위대로 정렬한 racer id */
  order: number[];
  /** racer id별 결승선을 지난 시간(초). 못 들어왔으면 null */
  times: (number | null)[];
  /** racer id별 달린 바퀴 수 */
  laps: number[];
  /** 내가 중간에 포기했는지 */
  gaveUp: boolean;
  /** 내가 조종한 racer id */
  mine: number;
  /** 장애물에 부딪힌 횟수 */
  hits: number;
}

interface RaceProps {
  /** 0이면 대기, 올라갈 때마다 새 레이스를 시작한다 */
  run: number;
  /** 내가 조종하는 친구 */
  controlId: number;
  /** 올라가면 포기 */
  abort: number;
  onCountdown: (n: number | null) => void;
  onDone: (result: RaceResult) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function Race({ run, controlId, abort, onCountdown, onDone }: RaceProps) {
  const groups = useRef<(Group | null)[]>([]);
  const bounce = useRef<(Group | null)[]>([]);
  const st = useRef({
    phase: 'idle' as 'idle' | 'count' | 'run' | 'done',
    t: 0,
    last: -1,
    me: 0,
    p: RACERS.map(() => 0),
    v: RACERS.map(() => 0.05),
    ph: RACERS.map(() => 0),
    fq: RACERS.map(() => 1.5),
    stun: RACERS.map(() => 0),
    finishT: RACERS.map(() => null as number | null),
    laneF: 0,
    laneT: 0,
    y: 0,
    vy: 0,
    slideT: 0,
    stamina: 1,
    hits: 0,
    abortReq: false,
  });

  useEffect(() => {
    if (run === 0) return;
    const s = st.current;
    s.phase = 'count';
    s.t = 0;
    s.last = -1;
    s.me = controlId;
    s.p = RACERS.map(() => 0);
    s.finishT = RACERS.map(() => null);
    s.stun = RACERS.map(() => 0);
    s.v = RACERS.map(() => 0.05 + Math.random() * 0.012);
    s.ph = RACERS.map(() => Math.random() * 6.28);
    s.fq = RACERS.map(() => 1.2 + Math.random() * 1.6);
    s.laneF = controlId;
    s.laneT = controlId;
    s.y = 0;
    s.vy = 0;
    s.slideT = 0;
    s.stamina = 1;
    s.hits = 0;
    s.abortReq = false;
    controls.jump = false;
    controls.slide = false;
    controls.lane = 0;
    world.race.active = true;
  }, [run, controlId]);

  useEffect(() => {
    if (abort > 0) st.current.abortReq = true;
  }, [abort]);

  useEffect(
    () => () => {
      world.racers = [];
      world.race.active = false;
    },
    [],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const me = s.me;

    const rankedIds = () =>
      RACERS.map((r) => r.id).sort((a, b) => {
        const fa = s.finishT[a];
        const fb = s.finishT[b];
        if (fa !== null && fb !== null) return fa - fb;
        if (fa !== null) return -1;
        if (fb !== null) return 1;
        return s.p[b] - s.p[a];
      });

    const finish = (gaveUp: boolean) => {
      s.phase = 'done';
      world.race.active = false;
      onCountdown(null);
      let order = rankedIds();
      // 포기했다면 내 순위는 맨 뒤로
      if (gaveUp) order = [...order.filter((id) => id !== me), me];
      onDone({
        order,
        times: [...s.finishT],
        laps: s.p.map((p) => Math.min(p, LAPS)),
        gaveUp,
        mine: me,
        hits: s.hits,
      });
    };

    if (s.abortReq && (s.phase === 'count' || s.phase === 'run')) {
      s.abortReq = false;
      finish(true);
    }

    if (s.phase === 'count') {
      s.t += dt;
      const n = 3 - Math.floor(s.t);
      if (s.t < 3) {
        if (n !== s.last) {
          s.last = n;
          onCountdown(n);
        }
      } else {
        s.phase = 'run';
        s.t = 0;
        onCountdown(0);
      }
      // 출발 신호 전에 눌러 둔 입력은 버린다
      controls.jump = false;
      controls.slide = false;
      controls.lane = 0;
    } else if (s.phase === 'run') {
      s.t += dt;

      // ── 내가 조종하는 친구
      if (controls.lane !== 0) {
        s.laneT = Math.max(0, Math.min(LANES.length - 1, s.laneT + controls.lane));
        controls.lane = 0;
      }
      s.laneF += (s.laneT - s.laneF) * Math.min(1, dt * 10);

      const grounded = s.y <= 0.001;
      if (controls.jump && grounded && s.slideT <= 0) {
        s.vy = 8.8;
        soundEffects.playPop();
      }
      if (controls.slide && grounded && s.slideT <= 0) s.slideT = 0.7;
      controls.jump = false;
      controls.slide = false;
      s.vy -= 24 * dt;
      s.y = Math.max(0, s.y + s.vy * dt);
      if (s.y === 0) s.vy = 0;
      s.slideT = Math.max(0, s.slideT - dt);

      const boosting =
        (controls.keys.has('w') || controls.keys.has('arrowup')) && s.stamina > 0.02 && s.stun[me] <= 0;
      s.stamina = clamp01(s.stamina + (boosting ? -0.4 : 0.16) * dt);
      const myPrev = s.p[me];
      const myV = BASE_SPEED * (boosting ? 1.3 : 1) * (s.stun[me] > 0 ? 0.3 : 1);
      s.stun[me] = Math.max(0, s.stun[me] - dt);
      s.p[me] += myV * dt;

      for (let k = 0; k < LAPS; k++) {
        for (const o of OBSTACLES) {
          const at = k + o.p;
          if (myPrev < at && s.p[me] >= at && Math.abs(s.laneF - o.lane) < 0.62) {
            const cleared = o.type === 'hurdle' ? s.y > 0.7 : s.slideT > 0;
            if (!cleared) {
              s.stun[me] = 0.9;
              s.hits += 1;
              world.race.hitAt = performance.now();
              soundEffects.playPurr();
            }
          }
        }
      }

      // ── 다른 친구들 (AI)
      RACERS.forEach((_, i) => {
        if (i === me) return;
        if (s.finishT[i] !== null) {
          s.p[i] = Math.min(LAPS + 0.05, s.p[i] + 0.02 * dt);
          return;
        }
        const diff = s.p[me] - s.p[i];
        // 너무 앞서거나 뒤처지지 않게 속도를 조금 조절해서 박빙으로 만든다
        const rubber = diff > 0.05 ? 1.08 : diff < -0.08 ? 0.94 : 1;
        const speed = s.v[i] * (1 + 0.25 * Math.sin(s.t * s.fq[i] + s.ph[i])) * rubber * (s.stun[i] > 0 ? 0.35 : 1);
        s.stun[i] = Math.max(0, s.stun[i] - dt);
        const prev = s.p[i];
        s.p[i] += speed * dt;
        for (let k = 0; k < LAPS; k++) {
          for (const o of OBSTACLES) {
            const at = k + o.p;
            if (prev < at && s.p[i] >= at && o.lane === i && Math.random() < 0.3) s.stun[i] = 0.7;
          }
        }
        if (s.p[i] >= LAPS) s.finishT[i] = s.t;
      });

      if (s.p[me] >= LAPS) {
        s.finishT[me] = s.t;
        finish(false);
      }
    }

    // ── 화면에 반영
    const running = s.phase === 'run';
    const board = rankedIds();
    world.racers = RACERS.map((_, i) => {
      const { x, z } = racerPos(Math.min(s.p[i], LAPS + 0.05), i === me ? s.laneF : i);
      return { x, z };
    });
    RACERS.forEach((_, i) => {
      const g = groups.current[i];
      if (!g) return;
      const lane = i === me ? s.laneF : i;
      const laps = Math.min(s.p[i], LAPS + 0.05);
      const { x, z } = racerPos(laps, lane);
      const { dx, dz } = dirAt(laps, lane);
      g.position.set(x, i === me ? s.y : 0, z);
      g.rotation.y = Math.atan2(dx, dz);
      const b = bounce.current[i];
      if (b) {
        const sliding = i === me && s.slideT > 0;
        b.position.y = running && s.finishT[i] === null && !sliding && (i !== me || s.y <= 0.001) ? Math.abs(Math.sin(s.t * 14 + i)) * 0.14 : 0;
        b.scale.set(1.1, sliding ? 0.6 : 1.1, sliding ? 1.25 : 1.1);
        b.rotation.x = sliding ? 0.35 : 0;
      }
    });
    if (s.phase === 'run' || s.phase === 'count') {
      const lane = s.laneF;
      const laps = Math.min(s.p[me], LAPS + 0.05);
      const pos = racerPos(laps, lane);
      const d = dirAt(laps, lane);
      const r = world.race;
      r.x = pos.x;
      r.z = pos.z;
      r.dx = d.dx;
      r.dz = d.dz;
      r.y = s.y;
      r.stamina = s.stamina;
      r.lap = Math.min(LAPS, Math.floor(s.p[me]) + 1);
      r.time = s.phase === 'run' ? s.t : 0;
      r.board = board.map((id) => ({
        id,
        name: RACERS[id].name,
        kind: RACERS[id].kind,
        laps: Math.min(s.p[id], LAPS),
        time: s.finishT[id],
        you: id === me,
      }));
    }
  });

  return (
    <>
      <Obstacles />
      {RACERS.map((r, i) => (
        <group
          key={r.id}
          ref={(el) => {
            groups.current[i] = el;
          }}
        >
          <group
            ref={(el) => {
              bounce.current[i] = el;
            }}
            scale={1.1}
          >
            <AnimalBody kind={r.kind} />
          </group>
          <Label
            position={[0, 2.1, 0]}
            text={r.id === controlId && run > 0 ? `⭐ 나 · ${NPC_STYLE[r.kind].emoji} ${r.name}` : `${i + 1}번 ${NPC_STYLE[r.kind].emoji} ${r.name}`}
            bg={r.id === controlId && run > 0 ? '#FFD166' : '#FFFFFF'}
            size={0.42}
          />
        </group>
      ))}
    </>
  );
}

// ─────────────────────────────────────────────
// 해변
// ─────────────────────────────────────────────
function Palm({ x, z, s, lean }: { x: number; z: number; s: number; lean: number }) {
  return (
    <group position={[x, 0, z]} scale={s} rotation={[0, lean * 3, lean]}>
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.3, 4, 8]} />
        <meshStandardMaterial color="#A57A4F" />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0, 4.1, 0]} rotation={[0.9, (i / 6) * Math.PI * 2, 0]}>
          <boxGeometry args={[0.5, 0.06, 2.6]} />
          <meshStandardMaterial color="#4FA860" />
        </mesh>
      ))}
    </group>
  );
}

function Umbrella({ x, z, c }: { x: number; z: number; c: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 2.6, 6]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow>
        <coneGeometry args={[1.7, 0.7, 10]} />
        <meshStandardMaterial color={c} />
      </mesh>
      <mesh position={[0.2, 0.04, 1.4]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[1.1, 2]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
}

function Foam() {
  const m = useRef<Mesh>(null);
  useFrame(() => {
    if (!m.current) return;
    const t = performance.now() / 1000;
    m.current.position.z = -24 + Math.sin(t * 0.9) * 1.1;
  });
  return (
    <mesh ref={m} position={[0, 0.07, -24]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[160, 1.4]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
    </mesh>
  );
}

export function BeachWorld() {
  const decor = useMemo(() => {
    const rnd = seeded(22);
    const balls = Array.from({ length: 4 }, (_, i) => ({
      x: -14 + i * 9 + rnd() * 3,
      z: 8 + rnd() * 8,
      c: ['#E87A5D', '#5AA9E6', '#F2B84B', '#9B7BE0'][i],
    }));
    return { palms: beachPalms(), balls };
  }, []);
  const balls = useRef<(Mesh | null)[]>([]);
  useFrame(() => {
    const t = performance.now() / 1000;
    balls.current.forEach((m, i) => {
      if (m) m.position.y = 0.5 + Math.abs(Math.sin(t * 2 + i)) * 0.35;
    });
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#F6E2AE" />
      </mesh>
      {/* 바다 — 북쪽 끝 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, -57]}>
        <planeGeometry args={[220, 66]} />
        <meshStandardMaterial color="#3FB5D9" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, -33]}>
        <planeGeometry args={[220, 14]} />
        <meshStandardMaterial color="#7ED3EC" transparent opacity={0.7} />
      </mesh>
      <Foam />

      {decor.palms.map((p, i) => (
        <Palm key={i} {...p} />
      ))}
      {BEACH_UMBRELLAS.map((u, i) => (
        <Umbrella key={i} {...u} />
      ))}

      {decor.balls.map((b, i) => (
        <mesh
          key={i}
          ref={(el) => {
            balls.current[i] = el;
          }}
          position={[b.x, 0.5, b.z]}
          castShadow
        >
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial color={b.c} />
        </mesh>
      ))}

      {/* 구조대 탑 */}
      <group position={[LIFEGUARD_TOWER[0], 0, LIFEGUARD_TOWER[1]]}>
        {[
          [-0.8, -0.8],
          [0.8, -0.8],
          [-0.8, 0.8],
          [0.8, 0.8],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 1.2, z]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 2.4, 6]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        ))}
        <mesh position={[0, 2.6, 0]} castShadow>
          <boxGeometry args={[2.2, 1.4, 2.2]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 3.5, 0]} castShadow>
          <boxGeometry args={[2.6, 0.3, 2.6]} />
          <meshStandardMaterial color="#E55934" />
        </mesh>
      </group>
    </group>
  );
}

/** 해변에 흩어진 조개. 가까이 가면 줍고, 주운 자리는 일정 시간 뒤에 다른 곳에 다시 나타난다. */
interface ShellSlot {
  x: number;
  z: number;
  /** null이면 놓여 있고, 숫자면 그 시각(ms)에 다시 나타난다 */
  at: number | null;
}

function randomShellSpot(avoid: { x: number; z: number }) {
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 6 + Math.random() * 18;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.9;
    if (Math.hypot(x - avoid.x, z - avoid.z) > 8) return { x, z };
  }
  return { x: 0, z: 0 };
}

export function Shells({ playerPos, onPick }: { playerPos: { current: { x: number; z: number } }; onPick: () => void }) {
  const [slots, setSlots] = useState<ShellSlot[]>(() => {
    const rnd = seeded(99);
    return Array.from({ length: SHELL_SLOTS }, () => {
      const a = rnd() * Math.PI * 2;
      const r = 6 + rnd() * 18;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.9, at: null };
    });
  });
  const slotsRef = useRef(slots);
  const meshes = useRef<(Group | null)[]>([]);

  useEffect(() => {
    slotsRef.current = slots;
    world.shells = slots.filter((s) => s.at === null).map((s) => ({ x: s.x, z: s.z }));
  }, [slots]);

  useEffect(
    () => () => {
      world.shells = [];
    },
    [],
  );

  useFrame(() => {
    const now = performance.now();
    const t = now / 1000;
    let next: ShellSlot[] | null = null;
    slotsRef.current.forEach((s, i) => {
      if (s.at !== null) {
        // 시간이 지나면 플레이어에게서 먼 곳에 다시 나타난다
        if (now >= s.at) {
          next ??= [...slotsRef.current];
          next[i] = { ...randomShellSpot(playerPos.current), at: null };
        }
        return;
      }
      const m = meshes.current[i];
      if (m) m.position.y = 0.25 + Math.sin(t * 2.5 + i) * 0.08;
      if (Math.hypot(s.x - playerPos.current.x, s.z - playerPos.current.z) < 1.3) {
        next ??= [...slotsRef.current];
        next[i] = { ...s, at: now + SHELL_RESPAWN_MS };
        onPick();
      }
    });
    if (next) {
      slotsRef.current = next;
      setSlots(next);
    }
  });

  return (
    <>
      {slots.map((p, i) =>
        p.at !== null ? null : (
          <group
            key={`${i}-${p.x.toFixed(2)}`}
            position={[p.x, 0.25, p.z]}
            ref={(el) => {
              meshes.current[i] = el;
            }}
          >
            <mesh scale={[1, 0.55, 1]} castShadow>
              <sphereGeometry args={[0.38, 14, 12]} />
              <meshStandardMaterial color="#FFB5C8" emissive="#FF8FB0" emissiveIntensity={0.25} />
            </mesh>
            <mesh position={[0, 0.2, 0]} scale={[0.7, 0.4, 0.7]}>
              <sphereGeometry args={[0.38, 12, 10]} />
              <meshStandardMaterial color="#FFF1F5" />
            </mesh>
          </group>
        ),
      )}
    </>
  );
}
