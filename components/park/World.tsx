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
export function seeded(seed: number) {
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
