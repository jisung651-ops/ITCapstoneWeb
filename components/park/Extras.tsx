'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh, MeshBasicMaterial } from 'three';
import { Label } from './Label';
import { seeded } from './World';
import { controls } from './controls';
import { CRAB_RESPAWN_S, GOAL } from './mapdefs';

export interface Cmd {
  key: string;
  n: number;
}

type PlayerPos = { current: { x: number; z: number } };

/** 명령이 새로 들어왔는지(n이 바뀌었는지) 프레임 안에서 확인하기 위한 도우미 */
export function useCmd(cmd: Cmd | null) {
  const ref = useRef<Cmd | null>(cmd);
  const last = useRef(cmd?.n ?? 0);
  useEffect(() => {
    ref.current = cmd;
  }, [cmd]);
  return () => {
    const c = ref.current;
    if (c && c.n !== last.current) {
      last.current = c.n;
      return c;
    }
    return null;
  };
}

// ─────────────────────────────────────────────
// 사과나무 — 흔들면 사과가 떨어지고, 먹으면 잠깐 빨라진다
// ─────────────────────────────────────────────
/** 흔든 나무에 사과가 다시 열리기까지 걸리는 시간 */
const APPLE_COOLDOWN = 6000;
/** 사과를 먹고 빨라지는 시간 */
const BUFF_MS = 15000;

interface FallenApple {
  id: number;
  x: number;
  z: number;
  delay: number;
}

function Apple({
  apple,
  playerPos,
  onTake,
}: {
  apple: FallenApple;
  playerPos: PlayerPos;
  onTake: (id: number) => void;
}) {
  const g = useRef<Group>(null);
  const st = useRef({ t: -apple.delay, y: 3.2, vy: 0 });
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    s.t += dt;
    if (s.t < 0) {
      g.current?.position.set(apple.x, 3.2, apple.z);
      return;
    }
    if (s.y > 0.28) {
      s.vy -= 16 * dt;
      s.y = Math.max(0.28, s.y + s.vy * dt);
      if (s.y === 0.28) s.vy = 0;
    } else if (Math.hypot(apple.x - playerPos.current.x, apple.z - playerPos.current.z) < 1.2) {
      onTake(apple.id);
    }
    g.current?.position.set(apple.x, s.y, apple.z);
  });
  return (
    <group ref={g} position={[apple.x, 3.2, apple.z]}>
      <mesh castShadow>
        <sphereGeometry args={[0.26, 14, 14]} />
        <meshStandardMaterial color="#E5372B" />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.14, 6]} />
        <meshStandardMaterial color="#6B4A2F" />
      </mesh>
    </group>
  );
}

function AppleTree({
  x,
  z,
  shakeAt,
  hasApples,
}: {
  x: number;
  z: number;
  shakeAt: number;
  hasApples: boolean;
}) {
  const g = useRef<Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const t = (performance.now() - shakeAt) / 1000;
    const k = t >= 0 && t < 1.1 ? Math.exp(-t * 3) : 0;
    g.current.rotation.z = Math.sin(t * 38) * 0.07 * k;
    g.current.rotation.x = Math.cos(t * 31) * 0.05 * k;
  });
  const dots = [
    [0.9, 2.9, 0.9],
    [-1.0, 2.6, 0.7],
    [0.2, 3.5, -1.0],
    [-0.6, 3.1, -1.1],
    [1.2, 3.2, -0.4],
    [-1.2, 3.3, 0.1],
  ];
  return (
    <group position={[x, 0, z]}>
      <group ref={g}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.42, 1.8, 8]} />
          <meshStandardMaterial color="#8B5E3C" />
        </mesh>
        <mesh position={[0, 2.8, 0]} castShadow>
          <icosahedronGeometry args={[1.8, 1]} />
          <meshStandardMaterial color="#5FB760" flatShading />
        </mesh>
        <mesh position={[0.8, 3.6, 0.2]} castShadow>
          <icosahedronGeometry args={[1.1, 1]} />
          <meshStandardMaterial color="#74C96B" flatShading />
        </mesh>
        {hasApples &&
          dots.map(([ax, ay, az], i) => (
            <mesh key={i} position={[ax, ay, az]}>
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshStandardMaterial color="#E5372B" />
            </mesh>
          ))}
      </group>
      <Label position={[0, 5.4, 0]} text={hasApples ? '🍎 사과나무' : '🍃 다시 자라는 중'} bg="#FFFFFF" size={0.4} />
    </group>
  );
}

export function AppleTrees({
  trees,
  cmd,
  playerPos,
  onBuff,
}: {
  trees: [number, number][];
  cmd: Cmd | null;
  playerPos: PlayerPos;
  onBuff: (until: number) => void;
}) {
  const take = useCmd(cmd);
  const rnd = useRef(seeded(77));
  const nextId = useRef(1);
  const [apples, setApples] = useState<FallenApple[]>([]);
  // 나무마다 마지막으로 흔든 시각 / 사과가 다시 열리는 시각
  const [shakeAt, setShakeAt] = useState<number[]>(() => trees.map(() => -1e9));
  const [readyAt, setReadyAt] = useState<number[]>(() => trees.map(() => 0));
  // 사과가 다시 열렸는지 판단하는 기준 시각. 렌더 중에는 시계를 읽지 않고 이 값만 쓴다.
  const [now, setNow] = useState(0);

  useFrame(() => {
    const c = take();
    if (c && c.key.startsWith('tree:')) {
      const i = Number(c.key.slice(5));
      const t0 = performance.now();
      if (!Number.isNaN(i) && trees[i]) {
        setNow(t0);
        setShakeAt((a) => a.map((v, k) => (k === i ? t0 : v)));
        if (t0 >= readyAt[i]) {
          setReadyAt((a) => a.map((v, k) => (k === i ? t0 + APPLE_COOLDOWN : v)));
          const [tx, tz] = trees[i];
          const fresh = Array.from({ length: 3 }, (_, n) => {
            const a = rnd.current() * Math.PI * 2;
            const r = 1.5 + rnd.current() * 1.3;
            return { id: nextId.current++, x: tx + Math.cos(a) * r, z: tz + Math.sin(a) * r, delay: n * 0.18 };
          });
          setApples((list) => [...list, ...fresh]);
        }
      }
    }
    // 사과가 다시 열리는 순간 화면을 한 번 갱신한다
    const t = performance.now();
    if (readyAt.some((r) => r > now && r <= t)) setNow(t);
  });

  const onTake = (id: number) => {
    setApples((list) => list.filter((a) => a.id !== id));
    const until = performance.now() + BUFF_MS;
    controls.speedUntil = until;
    onBuff(until);
  };

  return (
    <>
      {trees.map(([x, z], i) => (
        <AppleTree key={i} x={x} z={z} shakeAt={shakeAt[i]} hasApples={now >= readyAt[i]} />
      ))}
      {apples.map((a) => (
        <Apple key={a.id} apple={a} playerPos={playerPos} onTake={onTake} />
      ))}
    </>
  );
}

// ─────────────────────────────────────────────
// 분수에 동전 던지기
// ─────────────────────────────────────────────
function Coin({ from, onDone }: { from: { x: number; z: number }; onDone: () => void }) {
  const coin = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const t = useRef(0);
  useFrame((_, rawDt) => {
    t.current += Math.min(rawDt, 0.05);
    const T = 0.95;
    const k = Math.min(t.current / T, 1);
    if (coin.current) {
      coin.current.visible = k < 1;
      coin.current.position.set(from.x * (1 - k), 0.7 + 1.4 * (1 - k) + Math.sin(Math.PI * k) * 3.2, from.z * (1 - k));
      coin.current.rotation.x = t.current * 14;
      coin.current.rotation.z = t.current * 6;
    }
    if (ring.current) {
      const s = Math.max(0, t.current - T);
      ring.current.visible = s > 0 && s < 0.7;
      const grow = 0.3 + s * 4.2;
      ring.current.scale.set(grow, grow, 1);
      (ring.current.material as MeshBasicMaterial).opacity = Math.max(0, 0.9 - s * 1.3);
    }
    if (t.current > T + 0.75) onDone();
  });
  return (
    <>
      <mesh ref={coin} position={[from.x, 2, from.z]}>
        <cylinderGeometry args={[0.24, 0.24, 0.05, 20]} />
        <meshStandardMaterial color="#FFD34D" metalness={0.6} roughness={0.3} emissive="#FFB300" emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={ring} position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.85, 1, 32]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
      </mesh>
    </>
  );
}

export function CoinToss({ toss, playerPos }: { toss: Cmd | null; playerPos: PlayerPos }) {
  const take = useCmd(toss);
  const [coins, setCoins] = useState<{ id: number; x: number; z: number }[]>([]);
  const id = useRef(1);
  useFrame(() => {
    if (take()) {
      const { x, z } = playerPos.current;
      setCoins((c) => [...c, { id: id.current++, x, z }]);
    }
  });
  return (
    <>
      {coins.map((c) => (
        <Coin key={c.id} from={c} onDone={() => setCoins((list) => list.filter((k) => k.id !== c.id))} />
      ))}
    </>
  );
}

// ─────────────────────────────────────────────
// 해변 놀거리 — 공 차기, 게 잡기, 모래성 쌓기
// ─────────────────────────────────────────────
export type BeachStat = 'goal' | 'crab' | 'castle';

const BALL_START: [number, number] = [4, 14];
const BALL_R = 0.7;

function Goal() {
  const w = GOAL.halfWidth;
  return (
    <group position={[GOAL.x, 0, GOAL.z]}>
      {[-w, w].map((x) => (
        <mesh key={x} position={[x, 1.1, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 2.2, 8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      ))}
      <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, w * 2, 8]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      {/* 그물 */}
      <mesh position={[0, 1.1, -1.7]}>
        <planeGeometry args={[w * 2, 2.2, 8, 5]} />
        <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 2.2, -0.85]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w * 2, 1.7, 8, 4]} />
        <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.6} />
      </mesh>
      <Label position={[0, 3.3, 0]} text="⚽ 골대" bg="#FFFFFF" size={0.4} />
    </group>
  );
}

function Ball({ playerPos, onGoal }: { playerPos: PlayerPos; onGoal: (n: number) => void }) {
  const g = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const st = useRef({ x: BALL_START[0], z: BALL_START[1], y: BALL_R, vx: 0, vz: 0, vy: 0, cool: 0, scored: false, reset: 0, goals: 0 });
  const [flash, setFlash] = useState(false);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const p = playerPos.current;

    // 플레이어가 부딪히면 공이 튕겨 나간다
    s.cool -= dt;
    const dx = s.x - p.x;
    const dz = s.z - p.z;
    const d = Math.hypot(dx, dz);
    if (!s.scored && d < 1.5 && s.cool <= 0) {
      const nx = d > 0.001 ? dx / d : 0;
      const nz = d > 0.001 ? dz / d : 1;
      s.vx = nx * 10;
      s.vz = nz * 10;
      s.vy = 4.5;
      s.cool = 0.25;
    }

    s.vy -= 22 * dt;
    s.y += s.vy * dt;
    if (s.y < BALL_R) {
      s.y = BALL_R;
      s.vy = Math.abs(s.vy) > 1.2 ? -s.vy * 0.45 : 0;
    }
    const friction = Math.exp(-(s.y <= BALL_R + 0.01 ? 1.2 : 0.2) * dt);
    s.vx *= friction;
    s.vz *= friction;
    s.x += s.vx * dt;
    s.z += s.vz * dt;

    // 바깥 경계에서 튕긴다
    const r = Math.hypot(s.x, s.z);
    if (r > 28) {
      const nx = s.x / r;
      const nz = s.z / r;
      s.x = nx * 28;
      s.z = nz * 28;
      const dot = s.vx * nx + s.vz * nz;
      s.vx -= 1.6 * dot * nx;
      s.vz -= 1.6 * dot * nz;
    }
    // 골대 바깥쪽 모래 끝(바다 앞)에서도 튕긴다
    if (s.z < -22) {
      s.z = -22;
      s.vz = Math.abs(s.vz) * 0.4;
    }

    // 골: 골대 입구를 지나 안쪽으로 들어가면 득점
    const inMouth = Math.abs(s.x - GOAL.x) < GOAL.halfWidth - 0.35;
    if (!s.scored && inMouth && s.z < GOAL.z - 0.3 && s.z > GOAL.z - 1.8) {
      s.scored = true;
      s.reset = 1.8;
      s.goals += 1;
      onGoal(s.goals);
      setFlash(true);
    }
    if (s.scored) {
      s.vx *= 0.9;
      s.vz *= 0.9;
      s.z = Math.max(s.z, GOAL.z - 1.6);
      s.reset -= dt;
      if (s.reset <= 0) {
        s.scored = false;
        s.x = BALL_START[0];
        s.z = BALL_START[1];
        s.vx = 0;
        s.vz = 0;
        s.vy = 0;
        setFlash(false);
      }
    }

    g.current?.position.set(s.x, s.y, s.z);
    if (spin.current) {
      spin.current.rotation.x += (s.vz * dt) / BALL_R;
      spin.current.rotation.z -= (s.vx * dt) / BALL_R;
    }
  });

  return (
    <group ref={g} position={[BALL_START[0], BALL_R, BALL_START[1]]}>
      <group ref={spin}>
        <mesh castShadow>
          <icosahedronGeometry args={[BALL_R, 1]} />
          <meshStandardMaterial color="#FAFAFA" flatShading />
        </mesh>
        {[
          [0, 1, 0],
          [0.9, 0.4, 0.2],
          [-0.8, 0.3, 0.5],
          [0.1, -0.6, 0.8],
          [-0.3, -0.5, -0.8],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x * BALL_R * 0.97, y * BALL_R * 0.97, z * BALL_R * 0.97]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshStandardMaterial color="#38281F" />
          </mesh>
        ))}
      </group>
      {flash && <Label position={[0, 2.2, 0]} text="⚽ GOAL!" bg="#FFD166" size={0.7} />}
    </group>
  );
}

function Crab({
  start,
  seed,
  playerPos,
  onCatch,
}: {
  start: [number, number];
  seed: number;
  playerPos: PlayerPos;
  onCatch: () => void;
}) {
  const g = useRef<Group>(null);
  const body = useRef<Group>(null);
  const st = useRef({ x: start[0], z: start[1], tx: start[0], tz: start[1], wait: 0, hidden: 0, rnd: seeded(seed) });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const grp = g.current;
    if (!grp) return;

    if (s.hidden > 0) {
      s.hidden -= dt;
      grp.visible = false;
      if (s.hidden <= 0) {
        // 플레이어에게서 먼 곳에서 다시 나타난다
        for (let i = 0; i < 8; i++) {
          const x = -20 + s.rnd() * 40;
          const z = -12 + s.rnd() * 26;
          if (Math.hypot(x - playerPos.current.x, z - playerPos.current.z) > 9) {
            s.x = x;
            s.z = z;
            break;
          }
        }
        s.tx = s.x;
        s.tz = s.z;
        grp.visible = true;
      }
      return;
    }

    const px = playerPos.current.x;
    const pz = playerPos.current.z;
    const dx = s.x - px;
    const dz = s.z - pz;
    const d = Math.hypot(dx, dz);

    if (d < 1.15) {
      s.hidden = CRAB_RESPAWN_S;
      onCatch();
      return;
    }

    let speed = 1.1;
    if (d < 4.8) {
      // 도망친다. 정면으로만 달리지 않게 옆으로 살짝 비튼다.
      const nx = dx / d;
      const nz = dz / d;
      s.tx = s.x + (nx * 0.85 - nz * 0.5) * 4;
      s.tz = s.z + (nz * 0.85 + nx * 0.5) * 4;
      speed = 5.2;
    } else {
      const wd = Math.hypot(s.tx - s.x, s.tz - s.z);
      if (wd < 0.4) {
        s.wait -= dt;
        if (s.wait <= 0) {
          s.tx = Math.max(-22, Math.min(22, s.x + (s.rnd() - 0.5) * 8));
          s.tz = Math.max(-14, Math.min(16, s.z + (s.rnd() - 0.5) * 6));
          s.wait = 0.5 + s.rnd() * 1.5;
        }
      }
    }
    const mx = s.tx - s.x;
    const mz = s.tz - s.z;
    const md = Math.hypot(mx, mz);
    if (md > 0.2) {
      s.x += (mx / md) * speed * dt;
      s.z += (mz / md) * speed * dt;
    }
    s.x = Math.max(-26, Math.min(26, s.x));
    s.z = Math.max(-17, Math.min(20, s.z));

    grp.position.set(s.x, 0, s.z);
    // 집게발이 플레이어 쪽을 향한다
    grp.rotation.y = Math.atan2(px - s.x, pz - s.z);
    if (body.current) body.current.position.y = md > 0.2 ? Math.abs(Math.sin(performance.now() / 70)) * 0.06 : 0;
  });

  return (
    <group ref={g} position={[start[0], 0, start[1]]}>
      <group ref={body}>
        <mesh position={[0, 0.3, 0]} scale={[1, 0.55, 0.8]} castShadow>
          <sphereGeometry args={[0.42, 14, 12]} />
          <meshStandardMaterial color="#E5533D" />
        </mesh>
        {[-0.18, 0.18].map((x) => (
          <group key={x} position={[x, 0.52, 0.28]}>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.16, 6]} />
              <meshStandardMaterial color="#E5533D" />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0, 0.18, 0.04]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial color="#38281F" />
            </mesh>
          </group>
        ))}
        {[-0.48, 0.48].map((x) => (
          <group key={x} position={[x, 0.34, 0.34]}>
            <mesh position={[0, 0, 0.12]} scale={[1, 0.8, 1.2]} castShadow>
              <sphereGeometry args={[0.18, 10, 10]} />
              <meshStandardMaterial color="#F0644A" />
            </mesh>
          </group>
        ))}
        {[-1, 1].flatMap((side) =>
          [-0.12, 0.05, 0.22].map((z) => (
            <mesh key={`${side}${z}`} position={[side * 0.42, 0.14, -z]} rotation={[0, 0, side * 0.9]}>
              <cylinderGeometry args={[0.025, 0.025, 0.3, 5]} />
              <meshStandardMaterial color="#D14630" />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

const CASTLE_MAX = 5;

function Castle({ pos, cmd, onLevel }: { pos: [number, number]; cmd: Cmd | null; onLevel: (n: number) => void }) {
  const take = useCmd(cmd);
  const [level, setLevel] = useState(0);
  const levelRef = useRef(0);
  useFrame(() => {
    const c = take();
    if (c && c.key === 'castle') {
      const next = levelRef.current >= CASTLE_MAX ? 0 : levelRef.current + 1;
      levelRef.current = next;
      setLevel(next);
      onLevel(next);
    }
  });
  const sand = '#EBCB8B';
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.9, 2.2, 0.5, 16]} />
        <meshStandardMaterial color="#E3C081" />
      </mesh>
      {level >= 1 && (
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[1.5, 1.7, 0.9, 16]} />
          <meshStandardMaterial color={sand} />
        </mesh>
      )}
      {level >= 2 && (
        <mesh position={[0, 1.8, 0]} castShadow>
          <cylinderGeometry args={[1.1, 1.3, 0.85, 16]} />
          <meshStandardMaterial color={sand} />
        </mesh>
      )}
      {level >= 3 &&
        [
          [-1.2, -1.2],
          [1.2, -1.2],
          [-1.2, 1.2],
          [1.2, 1.2],
        ].map(([x, z]) => (
          <group key={`${x}${z}`} position={[x, 0.5, z]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.38, 1.3, 10]} />
              <meshStandardMaterial color={sand} />
            </mesh>
            <mesh position={[0, 1.5, 0]} castShadow>
              <coneGeometry args={[0.42, 0.55, 10]} />
              <meshStandardMaterial color="#E87A5D" />
            </mesh>
          </group>
        ))}
      {level >= 4 && (
        <mesh position={[0, 2.7, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.7, 1, 12]} />
          <meshStandardMaterial color={sand} />
        </mesh>
      )}
      {level >= 5 && (
        <group position={[0, 3.2, 0]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1, 6]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.28, 0.82, 0]}>
            <boxGeometry args={[0.56, 0.32, 0.03]} />
            <meshStandardMaterial color="#E55934" />
          </mesh>
        </group>
      )}
      <Label
        position={[0, 4.4, 0]}
        text={level >= CASTLE_MAX ? '🏰 완성! 다시 누르면 무너져요' : `🏰 ${level}/${CASTLE_MAX}`}
        bg={level >= CASTLE_MAX ? '#FFD166' : '#FFFFFF'}
        size={0.42}
      />
    </group>
  );
}

export function BeachFun({
  castle,
  playerPos,
  cmd,
  onStat,
}: {
  castle: [number, number];
  playerPos: PlayerPos;
  cmd: Cmd | null;
  onStat: (kind: BeachStat, n: number) => void;
}) {
  const crabs = useRef(0);
  const crabSpots = useMemo<[number, number][]>(
    () => [
      [-14, 8],
      [12, 10],
      [-6, -2],
      [16, -6],
      [2, 4],
    ],
    [],
  );
  return (
    <>
      <Goal />
      <Ball playerPos={playerPos} onGoal={(n) => onStat('goal', n)} />
      {crabSpots.map((c, i) => (
        <Crab
          key={i}
          start={c}
          seed={303 + i * 29}
          playerPos={playerPos}
          onCatch={() => {
            crabs.current += 1;
            onStat('crab', crabs.current);
          }}
        />
      ))}
      <Castle pos={castle} cmd={cmd} onLevel={(n) => onStat('castle', n)} />
    </>
  );
}
