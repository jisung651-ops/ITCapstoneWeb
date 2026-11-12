'use client';

import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Label } from './Label';
import { seeded } from './World';
import { resolveCollisions, type Collider } from './colliders';
import type { WanderArea } from './mapdefs';

export type NpcKind = 'dog' | 'cat' | 'rabbit' | 'fox';

export const NPC_STYLE: Record<NpcKind, { fur: string; belly: string; emoji: string }> = {
  dog: { fur: '#D9A66B', belly: '#F3DDB7', emoji: '🐕' },
  cat: { fur: '#EFA25C', belly: '#FFF1DE', emoji: '🐈' },
  rabbit: { fur: '#F4F0EA', belly: '#FFFFFF', emoji: '🐇' },
  fox: { fur: '#E8743B', belly: '#FFF4E6', emoji: '🦊' },
};

// 눌렀을 때 하는 말. 종마다 말투를 달리해서 눌러 보는 재미를 준다.
const NPC_LINES: Record<NpcKind, string[]> = {
  dog: ['멍멍! 🐾', '같이 놀자 멍!', '산책 가고 싶다 멍~', '꼬리가 저절로 흔들려요!'],
  cat: ['야옹~', '...쓰다듬어도 돼냥', '츄르 있냐옹?', '오늘은 기분이 좋다냥 😺'],
  rabbit: ['쫑긋!', '당근 좋아해요 🥕', '깡총깡총~', '귀 만져도 돼요!'],
  fox: ['콩! 콩!', '반가워요, 길잡이예요 🦊', '궁금한 건 저한테 물어봐요!', '오늘도 신나는 하루!'],
};

export function AnimalBody({ kind }: { kind: NpcKind }) {
  const st = NPC_STYLE[kind];
  const fox = kind === 'fox';
  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow scale={[0.8, 0.7, 1.15]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial color={st.fur} />
      </mesh>
      <mesh position={[0, 0.78, 0.55]} castShadow>
        <sphereGeometry args={[0.36, 16, 16]} />
        <meshStandardMaterial color={st.fur} />
      </mesh>
      <mesh position={[0, 0.7, 0.82]} scale={fox ? [0.8, 0.7, 1.2] : [1, 0.7, 0.8]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color={st.belly} />
      </mesh>
      <mesh position={[0, 0.74, fox ? 1.04 : 0.97]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#38281F" />
      </mesh>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.86, 0.84]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#38281F" />
        </mesh>
      ))}
      {/* 귀 */}
      {[-0.2, 0.2].map((x) =>
        kind === 'rabbit' ? (
          <mesh key={x} position={[x * 0.7, 1.35, 0.5]} scale={[0.6, 2.4, 0.5]} castShadow>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color={st.fur} />
          </mesh>
        ) : (
          <mesh
            key={x}
            position={[x, fox ? 1.18 : 1.1, 0.5]}
            rotation={[0, 0, kind === 'dog' ? (x > 0 ? -0.6 : 0.6) : 0]}
            castShadow
          >
            {kind === 'dog' ? <boxGeometry args={[0.14, 0.3, 0.08]} /> : <coneGeometry args={[0.12, fox ? 0.34 : 0.26, 4]} />}
            <meshStandardMaterial color={kind === 'dog' ? '#B9834A' : st.fur} />
          </mesh>
        ),
      )}
      {/* 꼬리 */}
      <mesh
        position={[0, 0.65, fox ? -0.75 : -0.6]}
        castShadow
        scale={kind === 'rabbit' ? [1, 1, 1] : fox ? [0.9, 0.9, 2.4] : [0.5, 0.5, 1.6]}
      >
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color={kind === 'rabbit' ? '#FFFFFF' : st.fur} />
      </mesh>
      {fox && (
        <mesh position={[0, 0.65, -1.12]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      )}
      {/* 다리 */}
      {[
        [-0.2, 0.35],
        [0.2, 0.35],
        [-0.2, -0.35],
        [0.2, -0.35],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.14, z]}>
          <cylinderGeometry args={[0.07, 0.08, 0.28, 8]} />
          <meshStandardMaterial color={st.belly} />
        </mesh>
      ))}
    </group>
  );
}

/** 위로 떠오르는 하트 */
function RisingHeart() {
  const g = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    g.current?.position.set(0, 2 + t.current * 1.2, 0);
  });
  return (
    <group ref={g}>
      <Label position={[0, 0, 0]} text="❤️" size={0.6} fontPx={80} />
    </group>
  );
}

export function NpcAnimal({
  kind,
  start,
  seed,
  playerPos,
  wander,
  colliders,
  active,
  posRef,
}: {
  kind: NpcKind;
  start: [number, number];
  seed: number;
  playerPos: { current: { x: number; z: number } };
  wander: WanderArea;
  colliders?: Collider[];
  /** 상호작용키로 "교감 중"인지. true면 제자리에 멈춰 플레이어를 바라본다 */
  active?: boolean;
  /** Scene이 근접 판정·카메라 포커스에 쓰도록 매 프레임 현재 좌표를 기록해 둔다 */
  posRef?: { current: { x: number; z: number } };
}) {
  const group = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const state = useRef({
    x: start[0],
    z: start[1],
    tx: start[0],
    tz: start[1],
    wait: 0,
    rot: 0,
    hop: 0,
    hopY: 0,
    line: 0,
    rnd: seeded(seed),
  });
  const [bubble, setBubble] = useState<string | null>(null);
  const [heart, setHeart] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const wasActive = useRef(false);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  // 교감이 막 시작된 순간(false → true) 한 번 반응한다
  useEffect(() => {
    if (!active || wasActive.current) {
      wasActive.current = !!active;
      return;
    }
    wasActive.current = true;
    const s = state.current;
    const lines = NPC_LINES[kind];
    s.line = (s.line + 1) % lines.length;
    s.hop = 6;
    setBubble(lines[s.line]);
    setHeart((n) => n + 1);
    timers.current.forEach(clearTimeout);
    timers.current = [setTimeout(() => setBubble(null), 2000), setTimeout(() => setHeart(0), 1400)];
  }, [active, kind]);

  useFrame((_, dt) => {
    const s = state.current;
    const g = group.current;
    if (!g) return;
    const dx = s.tx - s.x;
    const dz = s.tz - s.z;
    const dist = Math.hypot(dx, dz);
    // 교감 중일 때는 제자리에 멈춰 플레이어를 바라본다
    if (!active) {
      if (dist < 0.3) {
        s.wait -= dt;
        if (s.wait <= 0) {
          const a = s.rnd() * Math.PI * 2;
          const r = wander.rMin + s.rnd() * (wander.rMax - wander.rMin);
          s.tx = wander.cx + Math.cos(a) * r;
          s.tz = wander.cz + Math.sin(a) * r;
          s.wait = 1 + s.rnd() * 3;
        }
      } else {
        const speed = 1.6;
        s.x += (dx / dist) * speed * dt;
        s.z += (dz / dist) * speed * dt;
        const want = Math.atan2(dx, dz);
        let diff = want - s.rot;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        s.rot += diff * Math.min(1, dt * 8);
      }
      // 의자·나무 같은 고정 물체는 NPC도 통과하지 못한다
      if (colliders) resolveCollisions(s, colliders, 0.5);
    }
    // 눌렀을 때 폴짝 뛴다
    s.hop -= 16 * dt;
    s.hopY = Math.max(0, s.hopY + s.hop * dt);
    if (s.hopY === 0 && s.hop < 0) s.hop = 0;

    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.rot;
    if (inner.current) {
      const walking = !active && dist >= 0.3;
      inner.current.position.y = s.hopY + (walking ? Math.abs(Math.sin(performance.now() / 120)) * 0.08 : 0);
    }
    if (active) {
      // 교감 중에는 계속 플레이어 쪽을 바라본다
      const want = Math.atan2(playerPos.current.x - s.x, playerPos.current.z - s.z);
      let diff = want - s.rot;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      s.rot += diff * Math.min(1, dt * 6);
    } else {
      // 평소에는 플레이어가 가까이 멈춰 서 있을 때만 그쪽을 쳐다본다
      const pd = Math.hypot(playerPos.current.x - s.x, playerPos.current.z - s.z);
      if (pd < 2.2 && dist < 0.3) s.rot = Math.atan2(playerPos.current.x - s.x, playerPos.current.z - s.z);
    }
    if (posRef) {
      posRef.current.x = s.x;
      posRef.current.z = s.z;
    }
  });

  return (
    <group ref={group}>
      <group ref={inner}>
        <AnimalBody kind={kind} />
      </group>
      {heart > 0 && <RisingHeart key={heart} />}
      {bubble && <Label position={[0, 2, 0]} text={bubble} bg="#FFFFFF" size={0.45} />}
    </group>
  );
}

/** 맵마다 서 있는 길잡이 여우 토리. 가까이 가면 안내를 해 준다. */
export function GuideNpc({
  pos,
  playerPos,
  near,
  onSelect,
}: {
  pos: [number, number];
  playerPos: { current: { x: number; z: number } };
  near: boolean;
  onSelect: () => void;
}) {
  const g = useRef<Group>(null);
  const body = useRef<Group>(null);
  const mark = useRef<Group>(null);
  const rot = useRef(0);

  useFrame((_, dt) => {
    const t = performance.now() / 1000;
    if (body.current) body.current.position.y = Math.abs(Math.sin(t * 3)) * (near ? 0.14 : 0.04);
    if (mark.current) mark.current.position.y = 2.7 + Math.sin(t * 2.4) * 0.12;
    // 플레이어 쪽을 바라본다
    const want = Math.atan2(playerPos.current.x - pos[0], playerPos.current.z - pos[1]);
    let diff = want - rot.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rot.current += diff * Math.min(1, dt * 5);
    if (g.current) g.current.rotation.y = rot.current;
  });

  return (
    <group position={[pos[0], 0, pos[1]]}>
      {/* 안내판 */}
      <group position={[1.4, 0, -0.4]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 1.2, 8]} />
          <meshStandardMaterial color="#8B5E3C" />
        </mesh>
        <mesh position={[0, 1.3, 0]} rotation={[0, -0.4, 0]} castShadow>
          <boxGeometry args={[1.1, 0.7, 0.08]} />
          <meshStandardMaterial color="#FFF3D6" />
        </mesh>
        <Label position={[0, 1.3, 0.2]} text="안내" size={0.3} fontPx={64} />
      </group>
      <group
        ref={g}
        scale={1.25}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <group ref={body}>
          <AnimalBody kind="fox" />
          {/* 목도리 */}
          <mesh position={[0, 0.58, 0.42]} rotation={[0.5, 0, 0]}>
            <torusGeometry args={[0.3, 0.07, 8, 20]} />
            <meshStandardMaterial color="#E55934" />
          </mesh>
        </group>
      </group>
      <group ref={mark} position={[0, 2.7, 0]}>
        <Label position={[0, 0, 0]} text="💬 길잡이 토리" bg={near ? '#FFD166' : '#FFFFFF'} size={0.46} />
      </group>
    </group>
  );
}
