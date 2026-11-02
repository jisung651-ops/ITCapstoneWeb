'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import { Label } from './Label';
import { CanvasTexture, SRGBColorSpace, type Group, type Texture } from 'three';

/** 플레이어가 돌아다닐 수 있는 반경 */
export const PARK_RADIUS = 31;
/** 분수 충돌 반경 */
export const FOUNTAIN_RADIUS = 3.4;

// 시드 고정 난수 — 서버/클라이언트가 달라도 나무 배치가 매번 같게
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ─────────────────────────────────────────────
// 마을 광장과 잔디 공원
// ─────────────────────────────────────────────
function Tree({ x, z, s }: { x: number; z: number; s: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.38, 1.8, 8]} />
        <meshStandardMaterial color="#8B5E3C" />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial color="#5FB760" flatShading />
      </mesh>
      <mesh position={[0.7, 3.5, 0.2]} castShadow>
        <icosahedronGeometry args={[1.0, 1]} />
        <meshStandardMaterial color="#74C96B" flatShading />
      </mesh>
    </group>
  );
}

function House({ x, z, rot, wall, roof }: { x: number; z: number; rot: number; wall: string; roof: string }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[5, 3, 4.2]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[4.1, 2.2, 4]} />
        <meshStandardMaterial color={roof} flatShading />
      </mesh>
      <mesh position={[0, 1.0, 2.11]}>
        <boxGeometry args={[1, 2, 0.1]} />
        <meshStandardMaterial color="#8B5E3C" />
      </mesh>
      <mesh position={[-1.5, 1.8, 2.11]}>
        <boxGeometry args={[0.9, 0.9, 0.1]} />
        <meshStandardMaterial color="#BFE3F5" />
      </mesh>
      <mesh position={[1.5, 1.8, 2.11]}>
        <boxGeometry args={[0.9, 0.9, 0.1]} />
        <meshStandardMaterial color="#BFE3F5" />
      </mesh>
    </group>
  );
}

function Bench({ x, z, rot }: { x: number; z: number; rot: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.8, 0.12, 0.6]} />
        <meshStandardMaterial color="#B98557" />
      </mesh>
      <mesh position={[0, 0.9, -0.28]} castShadow>
        <boxGeometry args={[1.8, 0.5, 0.1]} />
        <meshStandardMaterial color="#B98557" />
      </mesh>
      {[-0.75, 0.75].map((dx) => (
        <mesh key={dx} position={[dx, 0.25, 0]}>
          <boxGeometry args={[0.1, 0.5, 0.5]} />
          <meshStandardMaterial color="#6B4A2F" />
        </mesh>
      ))}
    </group>
  );
}

function Fountain() {
  const water = useRef<Group>(null);
  useFrame((_, dt) => {
    if (water.current) water.current.rotation.y += dt * 0.6;
  });
  return (
    <group>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3, 3.2, 0.6, 32]} />
        <meshStandardMaterial color="#D8CDBB" />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[2.6, 2.6, 0.1, 32]} />
        <meshStandardMaterial color="#7CCBEF" transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.5, 1.6, 12]} />
        <meshStandardMaterial color="#D8CDBB" />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[1.1, 0.5, 0.35, 20]} />
        <meshStandardMaterial color="#D8CDBB" />
      </mesh>
      <group ref={water} position={[0, 2.55, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.5, 0.2, Math.sin((i * Math.PI) / 2) * 0.5]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#9FDDF7" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Park() {
  const decor = useMemo(() => {
    const rnd = seeded(42);
    const trees = Array.from({ length: 34 }, (_, i) => {
      const a = (i / 34) * Math.PI * 2 + rnd() * 0.2;
      const r = 38 + rnd() * 7;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.9 + rnd() * 0.7 };
    });
    // 공원 안쪽에 흩어진 꽃
    const flowers = Array.from({ length: 70 }, () => {
      const a = rnd() * Math.PI * 2;
      const r = 12 + rnd() * 19;
      const palette = ['#FF8FA3', '#FFD166', '#FFFFFF', '#B79CFF'];
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, c: palette[Math.floor(rnd() * palette.length)] };
    });
    return { trees, flowers };
  }, []);

  const houses = [
    { x: -22, z: -36, rot: 0.25, wall: '#FFE3C9', roof: '#E87A5D' },
    { x: -9, z: -39, rot: 0.05, wall: '#E5F1D8', roof: '#6FA86A' },
    { x: 6, z: -39, rot: -0.05, wall: '#FFF1B8', roof: '#D98A3D' },
    { x: 21, z: -36, rot: -0.25, wall: '#E3E9FF', roof: '#7B8FD6' },
  ];

  return (
    <group>
      {/* 잔디 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[56, 64]} />
        <meshStandardMaterial color="#8FD07A" />
      </mesh>
      {/* 광장 바닥 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[10, 48]} />
        <meshStandardMaterial color="#EFE3CE" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[9.4, 10, 48]} />
        <meshStandardMaterial color="#D8C6A8" />
      </mesh>
      {/* 길 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <planeGeometry args={[3.2, 62]} />
        <meshStandardMaterial color="#EAD9BC" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.016, 0]} receiveShadow>
        <planeGeometry args={[3.2, 62]} />
        <meshStandardMaterial color="#EAD9BC" />
      </mesh>

      <Fountain />

      {houses.map((h) => (
        <House key={h.x} {...h} />
      ))}
      {decor.trees.map((t, i) => (
        <Tree key={i} {...t} />
      ))}
      {decor.flowers.map((f, i) => (
        <mesh key={i} position={[f.x, 0.12, f.z]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color={f.c} />
        </mesh>
      ))}
      <Bench x={-7} z={4} rot={Math.PI / 2} />
      <Bench x={7} z={4} rot={-Math.PI / 2} />
      <Bench x={0} z={8} rot={Math.PI} />
    </group>
  );
}

// ─────────────────────────────────────────────
// 커뮤니티 동물 — 대표 사진을 둥근 액자로 세워 둔다
// ─────────────────────────────────────────────
/** 이미지를 불러와 정사각형으로 중앙 자르기한 텍스처로 돌려준다. 실패하면 null. */
function usePhotoTexture(url: string) {
  const [tex, setTex] = useState<Texture | null>(null);
  useEffect(() => {
    let alive = true;
    let made: CanvasTexture | null = null;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive) return;
      // 캔버스에 정사각형으로 잘라 그린 뒤 텍스처로 쓴다 (비율이 다른 사진도 찌그러지지 않게)
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = Math.max(0, (img.naturalHeight - side) / 2 - side * 0.1); // 얼굴이 위쪽에 있는 사진이 많아 살짝 위로
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      made = new CanvasTexture(canvas);
      made.colorSpace = SRGBColorSpace;
      setTex(made);
    };
    img.onerror = () => alive && setTex(null);
    img.src = url;
    return () => {
      alive = false;
      made?.dispose();
    };
  }, [url]);
  return tex;
}

export interface ParkPet {
  id: string;
  slug: string;
  name: string;
  species: 'dog' | 'cat';
  breed: string;
  avatar_url: string;
  treat_count: number;
  pat_count: number;
  /** DB에 없는 시연용 동물 — 간식/쓰다듬기가 저장되지 않는다 */
  demo?: boolean;
}

/** 펫 스탠드가 서는 자리. 안쪽 고리 → 바깥 고리 순으로 채운다. */
export function standPositions(count: number) {
  const out: [number, number][] = [];
  const inner = Math.min(count, 10);
  for (let i = 0; i < inner; i++) {
    const a = (i / inner) * Math.PI * 2 + Math.PI / inner;
    out.push([Math.cos(a) * 14, Math.sin(a) * 14]);
  }
  const outer = count - inner;
  for (let i = 0; i < outer; i++) {
    const a = (i / Math.max(outer, 1)) * Math.PI * 2;
    out.push([Math.cos(a) * 22, Math.sin(a) * 22]);
  }
  return out;
}

export function PetStand({
  pet,
  position,
  near,
  onSelect,
}: {
  pet: ParkPet;
  position: [number, number];
  near: boolean;
  onSelect: () => void;
}) {
  const tex = usePhotoTexture(pet.avatar_url);
  const float = useRef<Group>(null);
  useFrame(() => {
    if (!float.current) return;
    const t = performance.now() / 1000;
    float.current.position.y = 2.45 + Math.sin(t * 1.6 + position[0]) * 0.1;
  });

  const accent = pet.species === 'dog' ? '#E87A5D' : '#7B8FD6';
  return (
    <group position={[position[0], 0, position[1]]}>
      {/* 받침대 */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.1, 1.3, 0.5, 20]} />
        <meshStandardMaterial color="#E9D8BE" />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.06, 20]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 1.8, 8]} />
        <meshStandardMaterial color="#8B5E3C" />
      </mesh>

      {/* 떠 있는 사진 액자 */}
      <group
        ref={float}
        position={[0, 2.45, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <Billboard lockX lockZ>
          <mesh position={[0, 0, -0.02]}>
            <circleGeometry args={[near ? 1.06 : 0.98, 40]} />
            <meshBasicMaterial color={near ? '#FFD166' : accent} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.88, 40]} />
            {/* 사진이 늦게 도착해도 재질이 새로 만들어지도록 key를 다르게 준다 (이미 컴파일된 재질에 map을 나중에 붙이면 반영되지 않는다) */}
            {tex ? <meshBasicMaterial key="photo" map={tex} toneMapped={false} /> : <meshBasicMaterial key="blank" color="#F3E8DA" />}
          </mesh>
        </Billboard>
        <Label
          position={[0, -1.35, 0]}
          text={`${pet.species === 'dog' ? '🐶' : '🐱'} ${pet.name}`}
          bg={near ? '#FFD166' : 'rgba(255,255,255,0.92)'}
          size={0.42}
        />
      </group>
    </group>
  );
}

// ─────────────────────────────────────────────
// NPC 동물 — 공원을 돌아다닌다
// ─────────────────────────────────────────────
type NpcKind = 'dog' | 'cat' | 'rabbit';

const NPC_STYLE: Record<NpcKind, { fur: string; belly: string; sound: string; emoji: string }> = {
  dog: { fur: '#D9A66B', belly: '#F3DDB7', sound: '멍멍!', emoji: '🐕' },
  cat: { fur: '#EFA25C', belly: '#FFF1DE', sound: '야옹~', emoji: '🐈' },
  rabbit: { fur: '#F4F0EA', belly: '#FFFFFF', sound: '쫑긋!', emoji: '🐇' },
};

function AnimalBody({ kind }: { kind: NpcKind }) {
  const st = NPC_STYLE[kind];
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
      <mesh position={[0, 0.7, 0.82]} scale={[1, 0.7, 0.8]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color={st.belly} />
      </mesh>
      <mesh position={[0, 0.74, 0.97]}>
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
            position={[x, 1.1, 0.5]}
            rotation={[0, 0, kind === 'dog' ? (x > 0 ? -0.6 : 0.6) : 0]}
            castShadow
          >
            {kind === 'cat' ? <coneGeometry args={[0.12, 0.26, 4]} /> : <boxGeometry args={[0.14, 0.3, 0.08]} />}
            <meshStandardMaterial color={kind === 'dog' ? '#B9834A' : st.fur} />
          </mesh>
        ),
      )}
      {/* 꼬리 */}
      <mesh position={[0, 0.65, -0.6]} castShadow scale={kind === 'rabbit' ? [1, 1, 1] : [0.5, 0.5, 1.6]}>
        <sphereGeometry args={[kind === 'rabbit' ? 0.14 : 0.14, 10, 10]} />
        <meshStandardMaterial color={kind === 'rabbit' ? '#FFFFFF' : st.fur} />
      </mesh>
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

export function NpcAnimal({
  kind,
  start,
  seed,
  playerPos,
}: {
  kind: NpcKind;
  start: [number, number];
  seed: number;
  playerPos: { current: { x: number; z: number } };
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
    rnd: seeded(seed),
  });
  const [bubble, setBubble] = useState<string | null>(null);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (bubbleTimer.current && clearTimeout(bubbleTimer.current)), []);

  useFrame((_, dt) => {
    const s = state.current;
    const g = group.current;
    if (!g) return;
    const dx = s.tx - s.x;
    const dz = s.tz - s.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.3) {
      s.wait -= dt;
      if (s.wait <= 0) {
        // 광장 쪽 잔디 위에서만 돌아다닌다
        const a = s.rnd() * Math.PI * 2;
        const r = 5 + s.rnd() * 24;
        s.tx = Math.cos(a) * r;
        s.tz = Math.sin(a) * r;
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
    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.rot;
    if (inner.current) {
      const walking = dist >= 0.3;
      inner.current.position.y = walking ? Math.abs(Math.sin(performance.now() / 120)) * 0.08 : 0;
    }
    // 플레이어가 가까이 오면 그쪽을 쳐다본다
    const pd = Math.hypot(playerPos.current.x - s.x, playerPos.current.z - s.z);
    if (pd < 2.2 && dist < 0.3) s.rot = Math.atan2(playerPos.current.x - s.x, playerPos.current.z - s.z);
  });

  const say = () => {
    setBubble(`${NPC_STYLE[kind].sound} ❤️`);
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), 1800);
  };

  return (
    <group
      ref={group}
      onClick={(e) => {
        e.stopPropagation();
        say();
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <group ref={inner}>
        <AnimalBody kind={kind} />
      </group>
      {bubble && <Label position={[0, 2, 0]} text={bubble} bg="#FFFFFF" size={0.45} />}
    </group>
  );
}
