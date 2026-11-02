'use client';

import { useEffect, useRef } from 'react';
import { world } from './controls';
import type { MapDef } from './mapdefs';
import { TRACK_A, TRACK_B } from './Maps';

export interface MinimapMarker {
  x: number;
  z: number;
  color: string;
  /** 작은 글자(이모지)로 표시할 때 */
  text?: string;
}

const SIZE = 168;
const RACER_COLORS = ['#E87A5D', '#5AA9E6', '#9B7BE0', '#F2B84B'];

/** 오른쪽 아래 둥근 미니맵. 위쪽이 북쪽(화면 앞쪽)이다. */
export function Minimap({ map, markers }: { map: MapDef; markers: MinimapMarker[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    // 월드 좌표 → 캔버스 좌표. 맵 반경이 캔버스 안쪽 원에 꼭 맞는다.
    const half = SIZE / 2;
    const scale = (half - 8) / map.radius;
    const px = (x: number) => half + x * scale;
    const py = (z: number) => half + z * scale;

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      ctx.beginPath();
      ctx.arc(half, half, half - 2, 0, Math.PI * 2);
      ctx.clip();

      // 바닥
      ctx.fillStyle = map.id === 'beach' ? '#F6E2AE' : map.id === 'race' ? '#86CB6F' : '#8FD07A';
      ctx.fillRect(0, 0, SIZE, SIZE);

      if (map.id === 'plaza') {
        ctx.fillStyle = '#EFE3CE';
        ctx.beginPath();
        ctx.arc(px(0), py(0), 10 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7CCBEF';
        ctx.beginPath();
        ctx.arc(px(0), py(0), 3 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EAD9BC';
        ctx.fillRect(px(-1.6), 0, 3.2 * scale, SIZE);
        ctx.fillRect(0, py(-1.6), SIZE, 3.2 * scale);
      } else if (map.id === 'race') {
        ctx.fillStyle = '#D9895B';
        ctx.beginPath();
        ctx.ellipse(px(0), py(0), TRACK_A * 1.12 * scale, TRACK_B * 1.12 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9ADB7F';
        ctx.beginPath();
        ctx.ellipse(px(0), py(0), TRACK_A * 0.76 * scale, TRACK_B * 0.76 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 해변: 위쪽(북쪽)이 바다
        ctx.fillStyle = '#3FB5D9';
        ctx.fillRect(0, 0, SIZE, py(-24));
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, py(-24) - 1, SIZE, 2);
      }

      // 고정 표시 (포털·길잡이·액자 등)
      for (const m of markers) {
        ctx.fillStyle = m.color;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px(m.x), py(m.z), m.text ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (m.text) {
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(m.text, px(m.x), py(m.z) + 0.5);
        }
      }
      // 아직 안 주운 조개
      ctx.fillStyle = '#FF8FB0';
      for (const s of world.shells) {
        ctx.beginPath();
        ctx.arc(px(s.x), py(s.z), 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // 달리는 친구들
      world.racers.forEach((r, i) => {
        ctx.fillStyle = RACER_COLORS[i % RACER_COLORS.length];
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px(r.x), py(r.z), 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // 나 — 보는 방향을 가리키는 화살표
      const { x, z, heading } = world.player;
      ctx.save();
      ctx.translate(px(x), py(z));
      ctx.rotate(Math.PI - heading);
      ctx.fillStyle = '#E55934';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [map, markers]);

  return (
    <div
      className="absolute z-10 top-3 right-3 sm:top-auto sm:bottom-4 sm:right-4 rounded-full bg-white/80 p-1 shadow-warm border-2 border-white pointer-events-none"
      aria-label={`${map.name} 미니맵`}
      role="img"
    >
      <canvas ref={ref} className="block rounded-full w-[110px] h-[110px] sm:w-[168px] sm:h-[168px]" />
    </div>
  );
}
