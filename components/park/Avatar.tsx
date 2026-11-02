'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Accessories } from './Accessories';
import type { Outfit } from './shop';

export type AvatarStyle = 'block' | 'round';

export interface AvatarHandle {
  group: Group | null;
}

interface AvatarProps {
  style: AvatarStyle;
  color: string;
  /** 걷는 중인지 (팔다리 흔들기용) */
  movingRef: { current: boolean };
  /** 의자에 앉아 있는지 */
  sittingRef?: { current: boolean };
  /** 입고 있는 복장 */
  outfit?: Outfit;
}

const SKIN = '#FFDDB8';
const DARK = '#38281F';

function Face({ z, y, gap = 0.14, size = 0.045 }: { z: number; y: number; gap?: number; size?: number }) {
  return (
    <>
      <mesh position={[-gap, y, z]}>
        <sphereGeometry args={[size, 12, 12]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
      <mesh position={[gap, y, z]}>
        <sphereGeometry args={[size, 12, 12]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
    </>
  );
}

/** 로블록스풍 블록형 / 귀여운 둥근형 두 가지 아바타. 원점이 발바닥이다. */
export const Avatar = forwardRef<AvatarHandle, AvatarProps>(function Avatar({ style, color, movingRef, sittingRef, outfit }, ref) {
  const root = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const body = useRef<Group>(null);
  const phase = useRef(0);

  useImperativeHandle(ref, () => ({
    get group() {
      return root.current;
    },
  }));

  useFrame((_, dt) => {
    if (sittingRef?.current) {
      // 앉은 자세: 다리는 앞으로 뻗고 팔은 무릎 위에 올린다
      if (legL.current) legL.current.rotation.x = -1.45;
      if (legR.current) legR.current.rotation.x = -1.45;
      if (armL.current) armL.current.rotation.x = -0.6;
      if (armR.current) armR.current.rotation.x = -0.6;
      if (body.current) body.current.position.y = 0;
      return;
    }
    const moving = movingRef.current;
    phase.current += dt * (moving ? 11 : 0);
    const swing = moving ? Math.sin(phase.current) * 0.7 : 0;
    if (armL.current) armL.current.rotation.x = swing;
    if (armR.current) armR.current.rotation.x = -swing;
    if (legL.current) legL.current.rotation.x = -swing;
    if (legR.current) legR.current.rotation.x = swing;
    if (body.current) {
      // 걸을 때 통통 튀고, 서 있을 때는 숨 쉬듯 살짝 움직인다
      const t = performance.now() / 1000;
      body.current.position.y = moving ? Math.abs(Math.sin(phase.current)) * 0.08 : Math.sin(t * 2) * 0.012;
    }
  });

  if (style === 'block') {
    return (
      <group ref={root}>
        <group ref={body}>
          {/* 다리 */}
          <group ref={legL} position={[-0.17, 0.62, 0]}>
            <mesh position={[0, -0.31, 0]} castShadow>
              <boxGeometry args={[0.3, 0.62, 0.32]} />
              <meshStandardMaterial color="#4B5A8C" />
            </mesh>
          </group>
          <group ref={legR} position={[0.17, 0.62, 0]}>
            <mesh position={[0, -0.31, 0]} castShadow>
              <boxGeometry args={[0.3, 0.62, 0.32]} />
              <meshStandardMaterial color="#4B5A8C" />
            </mesh>
          </group>
          {/* 몸통 */}
          <mesh position={[0, 0.98, 0]} castShadow>
            <boxGeometry args={[0.72, 0.75, 0.38]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* 팔 */}
          <group ref={armL} position={[-0.5, 1.28, 0]}>
            <mesh position={[0, -0.3, 0]} castShadow>
              <boxGeometry args={[0.26, 0.64, 0.28]} />
              <meshStandardMaterial color={SKIN} />
            </mesh>
          </group>
          <group ref={armR} position={[0.5, 1.28, 0]}>
            <mesh position={[0, -0.3, 0]} castShadow>
              <boxGeometry args={[0.26, 0.64, 0.28]} />
              <meshStandardMaterial color={SKIN} />
            </mesh>
          </group>
          {/* 머리 */}
          <mesh position={[0, 1.6, 0]} castShadow>
            <boxGeometry args={[0.62, 0.58, 0.58]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
          <Face z={0.295} y={1.64} gap={0.15} size={0.05} />
          <mesh position={[0, 1.5, 0.295]}>
            <boxGeometry args={[0.2, 0.04, 0.01]} />
            <meshStandardMaterial color="#C4552E" />
          </mesh>
          {/* 머리카락 */}
          <mesh position={[0, 1.93, -0.02]}>
            <boxGeometry args={[0.68, 0.14, 0.62]} />
            <meshStandardMaterial color="#5A3D2B" />
          </mesh>
          {outfit && <Accessories style="block" outfit={outfit} />}
        </group>
      </group>
    );
  }

  return (
    <group ref={root}>
      <group ref={body}>
        {/* 짧고 통통한 다리 */}
        <group ref={legL} position={[-0.16, 0.34, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.12, 0.16, 6, 12]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
        </group>
        <group ref={legR} position={[0.16, 0.34, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.12, 0.16, 6, 12]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
        </group>
        {/* 둥근 몸통 */}
        <mesh position={[0, 0.78, 0]} castShadow scale={[1, 0.95, 0.9]}>
          <sphereGeometry args={[0.46, 24, 24]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <group ref={armL} position={[-0.46, 0.92, 0]}>
          <mesh position={[0, -0.16, 0]} castShadow>
            <capsuleGeometry args={[0.1, 0.18, 6, 12]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
        </group>
        <group ref={armR} position={[0.46, 0.92, 0]}>
          <mesh position={[0, -0.16, 0]} castShadow>
            <capsuleGeometry args={[0.1, 0.18, 6, 12]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
        </group>
        {/* 큰 둥근 머리 */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.46, 28, 28]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
        <Face z={0.4} y={1.52} gap={0.17} size={0.055} />
        {/* 볼터치 */}
        <mesh position={[-0.3, 1.42, 0.32]} scale={[1, 0.7, 0.3]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#FF9C8A" />
        </mesh>
        <mesh position={[0.3, 1.42, 0.32]} scale={[1, 0.7, 0.3]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#FF9C8A" />
        </mesh>
        {/* 머리 위 동그란 모자 장식 (머리 복장을 입으면 가린다) */}
        {!outfit?.head && (
          <mesh position={[0, 1.98, 0]} castShadow>
            <sphereGeometry args={[0.11, 14, 14]} />
            <meshStandardMaterial color={color} />
          </mesh>
        )}
        {outfit && <Accessories style="round" outfit={outfit} />}
      </group>
    </group>
  );
});
