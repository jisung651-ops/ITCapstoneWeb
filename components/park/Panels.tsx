'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Hand, X } from 'lucide-react';
import { TREAT_MENU } from '@/lib/treats';
import type { AvatarStyle } from './Avatar';
import { controls } from './controls';
import type { ParkPet } from './World';

export const COLORS = ['#E87A5D', '#F2B84B', '#6FB86A', '#5AA9E6', '#9B7BE0', '#F28CB1'];

// ─────────────────────────────────────────────
// DOM 오버레이 (시작 화면, 조작 버튼, 펫 패널)
// ─────────────────────────────────────────────
export function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef(false);

  const update = (e: React.PointerEvent) => {
    const rect = base.current?.getBoundingClientRect();
    if (!rect) return;
    const max = rect.width / 2;
    let dx = e.clientX - (rect.left + max);
    let dy = e.clientY - (rect.top + max);
    const d = Math.hypot(dx, dy);
    if (d > max) {
      dx = (dx / d) * max;
      dy = (dy / d) * max;
    }
    setKnob({ x: dx, y: dy });
    controls.joy = { x: dx / max, y: dy / max };
  };
  const end = () => {
    active.current = false;
    setKnob({ x: 0, y: 0 });
    controls.joy = { x: 0, y: 0 };
  };

  return (
    <div
      ref={base}
      className="w-28 h-28 rounded-full bg-white/50 border-2 border-white/80 backdrop-blur-sm touch-none select-none"
      onPointerDown={(e) => {
        active.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => active.current && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="이동 조이스틱"
    >
      <div
        className="w-12 h-12 rounded-full bg-[#E87A5D] shadow-md m-8 pointer-events-none"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}

export function PetPanel({
  pet,
  stats,
  onClose,
  onTreat,
  onPat,
}: {
  pet: ParkPet;
  stats: { treats: number; pats: number };
  onClose: () => void;
  onTreat: (emoji: string, soundType: 'pop' | 'chime' | 'sparkle' | 'purr') => void;
  onPat: () => void;
}) {
  const treats = TREAT_MENU[pet.species].slice(0, 3);
  const [line, setLine] = useState(pet.species === 'dog' ? '“랜선 집사님 왔다 멍!”' : '“...왔냐옹. 간식은?”');

  return (
    <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-80 z-20 animate-fade-up rounded-3xl bg-white/95 backdrop-blur border border-[#EBDCCF] shadow-warm p-4">
      <div className="flex items-start gap-3">
        <img src={pet.avatar_url} alt="" className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm" />
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight truncate">{pet.name}</p>
          <p className="text-xs text-[#7D6B5E] truncate">{pet.breed || (pet.species === 'dog' ? '강아지' : '고양이')}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="닫기" className="p-1.5 rounded-xl hover:bg-[#F5ECE1] text-[#7D6B5E]">
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-sm text-[#6D5344] mt-3">{line}</p>
      <p className="text-xs text-[#A69385] mt-1">
        🍖 간식 {stats.treats.toLocaleString()}개 · 🤚 쓰담 {stats.pats.toLocaleString()}번
      </p>

      <div className="grid grid-cols-4 gap-2 mt-3">
        {treats.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.name}
            onClick={() => {
              onTreat(t.emoji, t.soundType);
              setLine(t.thankYouMessages[Math.floor(Math.random() * t.thankYouMessages.length)]);
            }}
            className="hover-lift py-2 rounded-2xl bg-[#FFF3EA] border border-[#F2D6C4] text-2xl"
          >
            {t.emoji}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            onPat();
            setLine('“으헤헤… 기분 좋다!”');
          }}
          className="hover-lift py-2 rounded-2xl bg-[#EEF4FF] border border-[#D3E0FA] text-[#4A63B0] flex items-center justify-center"
          aria-label="쓰다듬기"
          title="쓰다듬기"
        >
          <Hand className="w-6 h-6" />
        </button>
      </div>
      <div className="flex items-center justify-between mt-3 text-xs">
        {pet.demo ? (
          <span className="text-[#A69385]">시연용 친구라 기록은 저장되지 않아요</span>
        ) : (
          <Link href={`/pet/${pet.slug}`} className="font-bold text-[#C4552E] hover:underline">
            프로필 보러가기 →
          </Link>
        )}
      </div>
    </div>
  );
}

export function StartScreen({
  style,
  color,
  setStyle,
  setColor,
  onStart,
}: {
  style: AvatarStyle;
  color: string;
  setStyle: (s: AvatarStyle) => void;
  setColor: (c: string) => void;
  onStart: () => void;
}) {
  const options: { value: AvatarStyle; label: string; desc: string; icon: string }[] = [
    { value: 'block', label: '블록형', desc: '네모네모 로블록스 느낌', icon: '🧱' },
    { value: 'round', label: '둥근형', desc: '동글동글 귀여운 느낌', icon: '🧸' },
  ];
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#38281F]/45 backdrop-blur-sm p-4">
      <div className="animate-pop-in w-full max-w-md rounded-[2rem] bg-[#FAF7F2] border border-[#EBDCCF] shadow-warm p-6 sm:p-8">
        <p className="text-xs font-bold text-[#C4552E] mb-1">🐾 랜선 펫파크</p>
        <h1 className="font-hand text-4xl font-bold text-[#38281F] mb-1">나만의 아바타를 골라요</h1>
        <p className="text-sm text-[#6D5344] mb-5">공원을 돌아다니며 친구들에게 간식을 주고 쓰다듬어 보세요.</p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => setStyle(o.value)}
              aria-pressed={style === o.value}
              className={`hover-lift p-4 rounded-2xl border-2 text-left ${
                style === o.value ? 'bg-white border-[#E87A5D]' : 'bg-white/60 border-[#EBDCCF]'
              }`}
            >
              <span className="text-4xl block mb-1">{o.icon}</span>
              <span className="font-bold text-[#38281F] block">{o.label}</span>
              <span className="text-xs text-[#7D6B5E]">{o.desc}</span>
            </button>
          ))}
        </div>

        <p className="text-xs font-bold text-[#6D5344] mb-2">옷 색깔</p>
        <div className="flex gap-2 mb-6">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`색상 ${c}`}
              aria-pressed={color === c}
              className={`w-9 h-9 rounded-full border-4 ${color === c ? 'border-[#38281F]' : 'border-white'} shadow-sm`}
              style={{ background: c }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onStart}
          className="hover-lift w-full py-3.5 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-lg shadow-sm"
        >
          공원에 놀러 가기
        </button>
        <p className="text-[11px] text-[#A69385] text-center mt-3">
          이동: 방향키/WASD (모바일은 조이스틱) · 점프: 스페이스 · 만나기: E 또는 클릭
        </p>
      </div>
    </div>
  );
}

