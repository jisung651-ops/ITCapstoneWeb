'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Label } from './Label';

type PlayerPos = { current: { x: number; z: number } };

/** 크레딧 교환 상인 — 해변 가판대를 지키는 거북이 */
export function Merchant({
  pos,
  playerPos,
  near,
  onSelect,
}: {
  pos: [number, number];
  playerPos: PlayerPos;
  near: boolean;
  onSelect: () => void;
}) {
  const turtle = useRef<Group>(null);
  const body = useRef<Group>(null);
  const rot = useRef(Math.PI);

  useFrame((_, dt) => {
    const t = performance.now() / 1000;
    if (body.current) body.current.position.y = Math.abs(Math.sin(t * 2.2)) * (near ? 0.1 : 0.03);
    // 가까이 온 손님 쪽을 바라본다
    const want = Math.atan2(playerPos.current.x - pos[0], playerPos.current.z - pos[1]);
    let diff = want - rot.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rot.current += diff * Math.min(1, dt * 4);
    if (turtle.current) turtle.current.rotation.y = rot.current;
  });

  return (
    <group position={[pos[0], 0, pos[1]]}>
      {/* 가판대 */}
      <group position={[0, 0, -1.7]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[2.8, 1, 1.1]} />
          <meshStandardMaterial color="#B98557" />
        </mesh>
        <mesh position={[0, 1.02, 0]}>
          <boxGeometry args={[3, 0.08, 1.2]} />
          <meshStandardMaterial color="#8B5E3C" />
        </mesh>
        {[-1.35, 1.35].map((x) => (
          <mesh key={x} position={[x, 1.6, 0.4]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 3.2, 6]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        ))}
        {[-1, 0, 1].map((i) => (
          <mesh key={i} position={[i * 0.95, 3.3, 0.25]} rotation={[0.35, 0, 0]} castShadow>
            <boxGeometry args={[0.95, 0.08, 1.6]} />
            <meshStandardMaterial color={i % 2 ? '#FFFFFF' : '#3FB5D9'} />
          </mesh>
        ))}
        {/* 진열된 조개 */}
        {[-0.8, -0.3, 0.3, 0.8].map((x) => (
          <mesh key={x} position={[x, 1.15, 0]} scale={[1, 0.55, 1]}>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshStandardMaterial color="#FFB5C8" />
          </mesh>
        ))}
      </group>

      {/* 거북이 상인 */}
      <group
        ref={turtle}
        scale={1.3}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <group ref={body}>
          <mesh position={[0, 0.5, 0]} scale={[1.05, 0.6, 1.25]} castShadow>
            <sphereGeometry args={[0.6, 16, 12]} />
            <meshStandardMaterial color="#4F9D6A" />
          </mesh>
          {[
            [0, 0.92, 0],
            [0.4, 0.78, 0.3],
            [-0.4, 0.78, 0.3],
            [0.4, 0.78, -0.35],
            [-0.4, 0.78, -0.35],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]} scale={[1, 0.35, 1]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial color="#3C8454" />
            </mesh>
          ))}
          <mesh position={[0, 0.3, 0]} scale={[1.0, 0.35, 1.2]}>
            <sphereGeometry args={[0.58, 14, 10]} />
            <meshStandardMaterial color="#F3E3B8" />
          </mesh>
          <mesh position={[0, 0.58, 0.85]} castShadow>
            <sphereGeometry args={[0.27, 14, 12]} />
            <meshStandardMaterial color="#8CC49A" />
          </mesh>
          {[-0.1, 0.1].map((x) => (
            <mesh key={x} position={[x, 0.66, 1.07]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#38281F" />
            </mesh>
          ))}
          {/* 작은 모자 */}
          <mesh position={[0, 0.88, 0.85]}>
            <cylinderGeometry args={[0.18, 0.2, 0.16, 12]} />
            <meshStandardMaterial color="#E55934" />
          </mesh>
          {[
            [-0.4, 0.5],
            [0.4, 0.5],
            [-0.4, -0.5],
            [0.4, -0.5],
          ].map(([x, z]) => (
            <mesh key={`${x}${z}`} position={[x, 0.12, z]}>
              <cylinderGeometry args={[0.13, 0.15, 0.24, 8]} />
              <meshStandardMaterial color="#8CC49A" />
            </mesh>
          ))}
        </group>
      </group>
      <Label position={[0, 3.9, 0]} text="🐢 크레딧 교환소" bg={near ? '#FFD166' : '#FFFFFF'} size={0.46} />
    </group>
  );
}
