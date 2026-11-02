'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { AvatarStyle } from './Avatar';
import type { Outfit } from './shop';

// 머리·등에 입히는 복장. 블록형/둥근형 아바타의 머리 크기와 몸 위치가 달라서 기준점과 크기를 따로 둔다.
const ANCHOR = {
  block: { top: 2.0, hs: 1, backY: 1.1, backZ: -0.21, bs: 1 },
  round: { top: 1.94, hs: 1.3, backY: 0.88, backZ: -0.4, bs: 1.15 },
} as const;

function Wings() {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  useFrame(() => {
    const flap = Math.sin(performance.now() / 180) * 0.18;
    if (left.current) left.current.rotation.z = 0.55 + flap;
    if (right.current) right.current.rotation.z = -0.55 - flap;
  });
  const wing = (
    <>
      <mesh scale={[0.9, 0.12, 0.45]} position={[0.5, 0.12, 0]}>
        <sphereGeometry args={[0.5, 14, 10]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.25} />
      </mesh>
      <mesh scale={[0.6, 0.1, 0.34]} position={[0.42, 0.36, 0]}>
        <sphereGeometry args={[0.5, 12, 8]} />
        <meshStandardMaterial color="#F3F7FF" emissive="#FFFFFF" emissiveIntensity={0.2} />
      </mesh>
    </>
  );
  return (
    <>
      <group ref={left} position={[-0.12, 0, 0]} rotation={[0, Math.PI, 0]}>
        {wing}
      </group>
      <group ref={right} position={[0.12, 0, 0]}>
        {wing}
      </group>
    </>
  );
}

function HeadItem({ id }: { id: string }) {
  switch (id) {
    case 'head-ribbon':
      return (
        <group position={[0.22, -0.02, 0.1]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.12, 0, 0]} scale={[1.3, 0.85, 0.6]} castShadow>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color="#FF7FAE" />
            </mesh>
          ))}
          <mesh castShadow>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#FF4F8F" />
          </mesh>
        </group>
      );
    case 'head-cap':
      return (
        <group>
          <mesh position={[0, 0.02, 0]} scale={[1, 0.65, 1]} castShadow>
            <sphereGeometry args={[0.35, 18, 14]} />
            <meshStandardMaterial color="#3F7BE0" />
          </mesh>
          <mesh position={[0, -0.04, 0.3]} castShadow>
            <boxGeometry args={[0.46, 0.04, 0.3]} />
            <meshStandardMaterial color="#2F5FB8" />
          </mesh>
        </group>
      );
    case 'head-cat':
      return (
        <group>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.2, 0.08, 0]} rotation={[0, 0, -s * 0.28]}>
              <mesh castShadow>
                <coneGeometry args={[0.13, 0.3, 4]} />
                <meshStandardMaterial color="#8A6B5E" />
              </mesh>
              <mesh position={[0, -0.02, 0.05]} scale={[0.6, 0.6, 0.4]}>
                <coneGeometry args={[0.13, 0.3, 4]} />
                <meshStandardMaterial color="#F4A3B8" />
              </mesh>
            </group>
          ))}
        </group>
      );
    case 'head-wizard':
      return (
        <group>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.5, 0.04, 20]} />
            <meshStandardMaterial color="#5A3FB5" />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <coneGeometry args={[0.34, 0.78, 16]} />
            <meshStandardMaterial color="#6B4FC8" />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.6} />
          </mesh>
          {[0.2, 0.45].map((y, i) => (
            <mesh key={y} position={[0.22 - i * 0.1, y, 0.22 - i * 0.07]}>
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshStandardMaterial color="#FFD166" emissive="#FFD166" emissiveIntensity={0.5} />
            </mesh>
          ))}
        </group>
      );
    case 'head-crown':
      return (
        <group>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.3, 0.14, 16]} />
            <meshStandardMaterial color="#FFC83D" metalness={0.5} roughness={0.35} />
          </mesh>
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.25, 0.22, Math.sin(a) * 0.25]} castShadow>
                <coneGeometry args={[0.07, 0.2, 6]} />
                <meshStandardMaterial color="#FFC83D" metalness={0.5} roughness={0.35} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.08, 0.29]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#E5372B" emissive="#E5372B" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

function BackItem({ id }: { id: string }) {
  switch (id) {
    case 'back-pack':
      return (
        <group>
          <mesh position={[0, 0, -0.1]} castShadow>
            <boxGeometry args={[0.5, 0.6, 0.22]} />
            <meshStandardMaterial color="#F08A3D" />
          </mesh>
          <mesh position={[0, 0.2, -0.1]}>
            <boxGeometry args={[0.52, 0.2, 0.24]} />
            <meshStandardMaterial color="#D9702A" />
          </mesh>
          <mesh position={[0, -0.12, -0.22]}>
            <boxGeometry args={[0.3, 0.2, 0.04]} />
            <meshStandardMaterial color="#FFD9A8" />
          </mesh>
        </group>
      );
    case 'back-cape':
      return (
        <group rotation={[0.1, 0, 0]}>
          <mesh position={[0, -0.12, -0.04]} castShadow>
            <boxGeometry args={[0.78, 0.98, 0.05]} />
            <meshStandardMaterial color="#D93B3B" />
          </mesh>
          <mesh position={[0, 0.34, 0.02]}>
            <boxGeometry args={[0.8, 0.12, 0.1]} />
            <meshStandardMaterial color="#FFD166" />
          </mesh>
        </group>
      );
    case 'back-wings':
      return <Wings />;
    default:
      return null;
  }
}

export function Accessories({ style, outfit }: { style: AvatarStyle; outfit: Outfit }) {
  const a = ANCHOR[style];
  return (
    <>
      {outfit.head && (
        <group position={[0, a.top, 0]} scale={a.hs}>
          <HeadItem id={outfit.head} />
        </group>
      )}
      {outfit.back && (
        <group position={[0, a.backY, a.backZ]} scale={a.bs}>
          <BackItem id={outfit.back} />
        </group>
      )}
    </>
  );
}
