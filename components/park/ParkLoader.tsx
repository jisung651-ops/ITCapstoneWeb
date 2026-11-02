'use client';

import dynamic from 'next/dynamic';
import type { ParkPet } from './World';

// 3D 라이브러리는 무거워서 /park에서만, 브라우저에서만 불러온다
const ParkGame = dynamic(() => import('./ParkGame'), {
  ssr: false,
  loading: () => (
    <div className="h-[calc(100svh-3.75rem)] flex items-center justify-center bg-[#BFE3F5] text-[#38281F]">
      <p className="font-hand text-3xl animate-float">🐾 펫파크로 가는 중...</p>
    </div>
  ),
});

export function ParkLoader({ pets }: { pets: ParkPet[] }) {
  return <ParkGame pets={pets} />;
}
