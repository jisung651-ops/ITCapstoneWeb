'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Path, Shape, type Group, type Mesh } from 'three';
import { AnimalBody, NPC_STYLE, type NpcKind } from './Animals';
import { Label } from './Label';
import { seeded } from './World';
import { world } from './controls';
import { SHELL_TOTAL } from './mapdefs';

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
export const TRACK_A = 24;
export const TRACK_B = 16;
const LANES = [1.04, 0.97, 0.9, 0.83];

export const RACERS: { id: number; name: string; kind: NpcKind }[] = [
  { id: 0, name: '번개', kind: 'dog' },
  { id: 1, name: '나비', kind: 'cat' },
  { id: 2, name: '깡총이', kind: 'rabbit' },
  { id: 3, name: '불꽃', kind: 'fox' },
];

/** p(0~1)만큼 달린 레인 위의 위치. 출발선은 관람석 쪽(남쪽)이고 오른쪽(+x)으로 달린다. */
function racerPos(p: number, lane: number) {
  const th = Math.PI / 2 - Math.PI * 2 * p;
  const s = LANES[lane];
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

interface RaceProps {
  /** 0이면 대기, 올라갈 때마다 새 레이스를 시작한다 */
  run: number;
  cheerId: number | null;
  onCountdown: (n: number | null) => void;
  onDone: (order: number[]) => void;
}

export function Race({ run, cheerId, onCountdown, onDone }: RaceProps) {
  const groups = useRef<(Group | null)[]>([]);
  const bounce = useRef<(Group | null)[]>([]);
  const st = useRef({
    phase: 'idle' as 'idle' | 'count' | 'run' | 'done',
    t: 0,
    last: -1,
    p: RACERS.map(() => 0),
    v: RACERS.map(() => 0.05),
    ph: RACERS.map(() => 0),
    fq: RACERS.map(() => 1.5),
    finishT: RACERS.map(() => null as number | null),
    order: [] as number[],
  });

  useEffect(() => {
    if (run === 0) return;
    const s = st.current;
    s.phase = 'count';
    s.t = 0;
    s.last = -1;
    s.p = RACERS.map(() => 0);
    s.finishT = RACERS.map(() => null);
    s.order = [];
    s.v = RACERS.map(() => 0.05 + Math.random() * 0.012);
    s.ph = RACERS.map(() => Math.random() * 6.28);
    s.fq = RACERS.map(() => 1.2 + Math.random() * 1.6);
  }, [run]);

  useEffect(
    () => () => {
      world.racers = [];
    },
    [],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;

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
    } else if (s.phase === 'run') {
      s.t += dt;
      const avg = s.p.reduce((a, b) => a + b, 0) / s.p.length;
      RACERS.forEach((_, i) => {
        if (s.finishT[i] !== null) {
          // 결승선을 지나면 천천히 멈춘다
          s.p[i] = Math.min(1.05, s.p[i] + 0.02 * dt);
          return;
        }
        let speed = s.v[i] * (1 + 0.4 * Math.sin(s.t * s.fq[i] + s.ph[i]));
        // 너무 뒤처지면 살짝 따라잡게 해서 끝까지 박빙이 되게 한다
        if (s.p[i] < avg - 0.04) speed *= 1.1;
        s.p[i] += speed * dt;
        if (s.p[i] >= 1) {
          s.finishT[i] = s.t;
          s.order.push(i);
        }
      });
      if (s.order.length === RACERS.length) {
        s.phase = 'done';
        onDone([...s.order]);
      }
    }

    const running = s.phase === 'run';
    world.racers = RACERS.map((_, i) => {
      const { x, z } = racerPos(s.p[i], i);
      return { x, z };
    });
    RACERS.forEach((_, i) => {
      const g = groups.current[i];
      if (!g) return;
      const { x, z, th, s: sc } = racerPos(s.p[i], i);
      g.position.set(x, 0, z);
      g.rotation.y = Math.atan2(TRACK_A * sc * Math.sin(th), -TRACK_B * sc * Math.cos(th));
      const b = bounce.current[i];
      if (b) b.position.y = running && s.finishT[i] === null ? Math.abs(Math.sin(s.t * 14 + i)) * 0.14 : 0;
    });
  });

  return (
    <>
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
            text={`${i + 1}번 ${NPC_STYLE[r.kind].emoji} ${r.name}`}
            bg={cheerId === r.id ? '#FFD166' : '#FFFFFF'}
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
    const rnd = seeded(21);
    const palms = Array.from({ length: 9 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return { x: side * (22 + rnd() * 10), z: -18 + rnd() * 34, s: 0.9 + rnd() * 0.5, lean: (rnd() - 0.5) * 0.35 };
    });
    const balls = Array.from({ length: 4 }, (_, i) => ({
      x: -14 + i * 9 + rnd() * 3,
      z: 8 + rnd() * 8,
      c: ['#E87A5D', '#5AA9E6', '#F2B84B', '#9B7BE0'][i],
    }));
    return { palms, balls };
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
      <Umbrella x={-9} z={10} c="#E87A5D" />
      <Umbrella x={6} z={13} c="#5AA9E6" />
      <Umbrella x={16} z={4} c="#F2B84B" />
      <Umbrella x={-18} z={0} c="#9B7BE0" />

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

      {/* 모래성 */}
      <group position={[-10, 0, -6]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[1.6, 1.9, 1, 14]} />
          <meshStandardMaterial color="#EBCB8B" />
        </mesh>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[1.0, 1.3, 0.9, 14]} />
          <meshStandardMaterial color="#EBCB8B" />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow>
          <coneGeometry args={[0.7, 1, 12]} />
          <meshStandardMaterial color="#E87A5D" />
        </mesh>
      </group>

      {/* 구조대 탑 */}
      <group position={[18, 0, -12]}>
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

/** 해변에 흩어진 조개. 가까이 가면 줍는다. */
export function Shells({
  playerPos,
  onCount,
}: {
  playerPos: { current: { x: number; z: number } };
  onCount: (n: number) => void;
}) {
  const spots = useMemo(() => {
    const rnd = seeded(99);
    return Array.from({ length: SHELL_TOTAL }, () => {
      const a = rnd() * Math.PI * 2;
      const r = 6 + rnd() * 18;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.9 };
    });
  }, []);
  const [taken, setTaken] = useState<boolean[]>(() => spots.map(() => false));
  const takenRef = useRef(taken);
  const meshes = useRef<(Group | null)[]>([]);

  useEffect(() => {
    world.shells = spots.filter((_, i) => !taken[i]);
    onCount(taken.filter(Boolean).length);
  }, [taken, spots, onCount]);

  useEffect(
    () => () => {
      world.shells = [];
    },
    [],
  );

  useFrame(() => {
    const t = performance.now() / 1000;
    let changed = false;
    const next = [...takenRef.current];
    spots.forEach((p, i) => {
      if (next[i]) return;
      const m = meshes.current[i];
      if (m) m.position.y = 0.25 + Math.sin(t * 2.5 + i) * 0.08;
      if (Math.hypot(p.x - playerPos.current.x, p.z - playerPos.current.z) < 1.3) {
        next[i] = true;
        changed = true;
      }
    });
    if (changed) {
      takenRef.current = next;
      setTaken(next);
    }
  });

  return (
    <>
      {spots.map((p, i) =>
        taken[i] ? null : (
          <group
            key={i}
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
