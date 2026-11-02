'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import confetti from 'canvas-confetti';
import { Hand, X } from 'lucide-react';
import { addPats, giveTreat } from '@/lib/actions';
import { TREAT_MENU } from '@/lib/treats';
import { soundEffects } from '@/lib/audio';
import { Avatar, type AvatarHandle, type AvatarStyle } from './Avatar';
import { controls, resetControls } from './controls';
import { Label } from './Label';
import { FOUNTAIN_RADIUS, NpcAnimal, PARK_RADIUS, Park, PetStand, standPositions, type ParkPet } from './World';

const COLORS = ['#E87A5D', '#F2B84B', '#6FB86A', '#5AA9E6', '#9B7BE0', '#F28CB1'];
const EMOTES = ['👋', '😊', '❤️', '🎉'];
const NEAR_DISTANCE = 3.6;

interface SceneProps {
  pets: ParkPet[];
  style: AvatarStyle;
  color: string;
  emote: { emoji: string; n: number } | null;
  nearId: string | null;
  onNear: (id: string | null) => void;
  onSelect: (id: string) => void;
}

/** 플레이어 이동 + 카메라 추적 + NPC/펫 배치 */
function Scene({ pets, style, color, emote, nearId, onNear, onSelect }: SceneProps) {
  const avatar = useRef<AvatarHandle>(null);
  const moving = useRef(false);
  const pos = useRef({ x: 0, z: 17 });
  const heading = useRef(Math.PI);
  const vy = useRef(0);
  const y = useRef(0);
  const camTarget = useMemo(() => new Vector3(), []);
  const { camera } = useThree();
  const stands = useMemo(() => standPositions(pets.length), [pets.length]);
  const nearRef = useRef<string | null>(null);

  useEffect(() => {
    camera.position.set(0, 9, 28);
  }, [camera]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { keys, joy } = controls;
    const pressed = (...ks: string[]) => (ks.some((k) => keys.has(k)) ? 1 : 0);
    const ix = joy.x + pressed('arrowright', 'd') - pressed('arrowleft', 'a');
    const iz = joy.y + pressed('arrowdown', 's') - pressed('arrowup', 'w');
    const len = Math.hypot(ix, iz);
    moving.current = len > 0.1;

    if (moving.current) {
      const nx = ix / Math.max(len, 1);
      const nz = iz / Math.max(len, 1);
      const speed = 6;
      pos.current.x += nx * speed * dt;
      pos.current.z += nz * speed * dt;
      const want = Math.atan2(nx, nz);
      let diff = want - heading.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      heading.current += diff * Math.min(1, dt * 12);
    }

    // 분수는 통과하지 못하고, 공원 바깥으로도 나가지 못한다
    const r = Math.hypot(pos.current.x, pos.current.z);
    if (r < FOUNTAIN_RADIUS + 0.5 && r > 0) {
      pos.current.x *= (FOUNTAIN_RADIUS + 0.5) / r;
      pos.current.z *= (FOUNTAIN_RADIUS + 0.5) / r;
    } else if (r > PARK_RADIUS) {
      pos.current.x *= PARK_RADIUS / r;
      pos.current.z *= PARK_RADIUS / r;
    }

    // 점프
    if (controls.jump && y.current <= 0.001) {
      vy.current = 6.5;
      soundEffects.playPop();
    }
    controls.jump = false;
    vy.current -= 18 * dt;
    y.current = Math.max(0, y.current + vy.current * dt);
    if (y.current === 0) vy.current = 0;

    const g = avatar.current?.group;
    if (g) {
      g.position.set(pos.current.x, y.current, pos.current.z);
      g.rotation.y = heading.current;
    }

    // 카메라: 플레이어 뒤쪽 위에서 부드럽게 따라간다
    camTarget.set(pos.current.x, 9, pos.current.z + 11);
    camera.position.lerp(camTarget, 1 - Math.exp(-5 * dt));
    camera.lookAt(pos.current.x, 1.2, pos.current.z);

    // 가장 가까운 펫 찾기
    let best: string | null = null;
    let bestDist = NEAR_DISTANCE;
    for (let i = 0; i < pets.length; i++) {
      const [sx, sz] = stands[i];
      const d = Math.hypot(sx - pos.current.x, sz - pos.current.z);
      if (d < bestDist) {
        bestDist = d;
        best = pets[i].id;
      }
    }
    if (best !== nearRef.current) {
      nearRef.current = best;
      onNear(best);
    }
  });

  const npcs = useMemo(
    () =>
      [
        { kind: 'dog', start: [-12, 6] },
        { kind: 'cat', start: [12, 8] },
        { kind: 'rabbit', start: [-6, -10] },
        { kind: 'dog', start: [8, -12] },
        { kind: 'cat', start: [-16, -4] },
        { kind: 'rabbit', start: [17, -2] },
        { kind: 'dog', start: [0, 24] },
      ] as const,
    [],
  );

  return (
    <>
      <color attach="background" args={['#BFE3F5']} />
      <fog attach="fog" args={['#EAF4FA', 45, 110]} />
      <hemisphereLight args={['#FFFFFF', '#9AD18A', 0.9]} />
      <directionalLight
        position={[20, 35, 15]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-far={120}
      />

      <Park />

      {pets.map((p, i) => (
        <PetStand key={p.id} pet={p} position={stands[i]} near={nearId === p.id} onSelect={() => onSelect(p.id)} />
      ))}
      {npcs.map((n, i) => (
        <NpcAnimal key={i} kind={n.kind} start={[n.start[0], n.start[1]]} seed={101 + i * 37} playerPos={pos} />
      ))}

      <Avatar ref={avatar} style={style} color={color} movingRef={moving} />
      {emote && <EmoteBubble key={emote.n} emoji={emote.emoji} pos={pos} yRef={y} />}
    </>
  );
}

/** 아바타 머리 위에 떠올랐다 사라지는 이모티콘 */
function EmoteBubble({ emoji, pos, yRef }: { emoji: string; pos: React.MutableRefObject<{ x: number; z: number }>; yRef: React.MutableRefObject<number> }) {
  const ref = useRef<import('three').Group>(null);
  useFrame(() => {
    ref.current?.position.set(pos.current.x, yRef.current + 2.8, pos.current.z);
  });
  return (
    <group ref={ref}>
      <Label position={[0, 0, 0]} text={emoji} size={1} fontPx={96} />
    </group>
  );
}

// ─────────────────────────────────────────────
// DOM 오버레이 (시작 화면, 조작 버튼, 펫 패널)
// ─────────────────────────────────────────────
function Joystick() {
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

function PetPanel({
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
    <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80 z-20 animate-fade-up rounded-3xl bg-white/95 backdrop-blur border border-[#EBDCCF] shadow-warm p-4">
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

function StartScreen({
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
          이동: 방향키/WASD (모바일은 조이스틱) · 점프: 스페이스 · 만나기: E 또는 사진 클릭
        </p>
      </div>
    </div>
  );
}

export default function ParkGame({ pets }: { pets: ParkPet[] }) {
  const [started, setStarted] = useState(false);
  const [style, setStyle] = useState<AvatarStyle>('block');
  const [color, setColor] = useState(COLORS[0]);
  const [nearId, setNearId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [emote, setEmote] = useState<{ emoji: string; n: number } | null>(null);
  const [stats, setStats] = useState<Record<string, { treats: number; pats: number }>>(() =>
    Object.fromEntries(pets.map((p) => [p.id, { treats: p.treat_count, pats: p.pat_count }])),
  );

  const pendingPats = useRef<{ id: string; count: number } | null>(null);
  const patTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selected = pets.find((p) => p.id === selectedId) ?? null;

  const flushPats = useCallback(() => {
    if (patTimer.current) clearTimeout(patTimer.current);
    patTimer.current = null;
    const pending = pendingPats.current;
    pendingPats.current = null;
    if (pending && pending.count > 0) void addPats(pending.id, pending.count);
  }, []);

  useEffect(() => () => flushPats(), [flushPats]);

  const select = useCallback(
    (id: string | null) => {
      if (id !== selectedId) flushPats();
      setSelectedId(id);
    },
    [selectedId, flushPats],
  );

  useEffect(() => {
    if (!started) return;
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ') {
        e.preventDefault();
        controls.jump = true;
      } else if (k === 'e') {
        if (nearId) select(nearId);
      } else if (k === 'escape') {
        select(null);
      } else {
        controls.keys.add(k);
      }
    };
    const up = (e: KeyboardEvent) => controls.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      resetControls();
    };
  }, [started, nearId, select]);

  const onTreat = (emoji: string, soundType: 'pop' | 'chime' | 'sparkle' | 'purr') => {
    if (!selected) return;
    if (soundType === 'pop') soundEffects.playPop();
    else if (soundType === 'chime') soundEffects.playChime();
    else if (soundType === 'sparkle') soundEffects.playSparkle();
    else soundEffects.playPurr();
    confetti({ particleCount: 40, spread: 70, origin: { y: 0.75 }, colors: ['#E87A5D', '#FFD166', '#06D6A0'] });
    setStats((s) => ({ ...s, [selected.id]: { ...s[selected.id], treats: s[selected.id].treats + 1 } }));
    setEmote({ emoji, n: Date.now() });
    if (!selected.demo) void giveTreat(selected.id, false);
  };

  const onPat = () => {
    if (!selected) return;
    soundEffects.playPurr();
    setStats((s) => ({ ...s, [selected.id]: { ...s[selected.id], pats: s[selected.id].pats + 1 } }));
    if (selected.demo) return;
    // 쓰다듬기는 모아서 한 번에 보낸다 (연타해도 요청이 폭주하지 않게)
    const cur = pendingPats.current;
    pendingPats.current = { id: selected.id, count: (cur?.id === selected.id ? cur.count : 0) + 1 };
    if (patTimer.current) clearTimeout(patTimer.current);
    patTimer.current = setTimeout(flushPats, 1200);
  };

  return (
    <div className="relative w-full h-[calc(100svh-3.75rem)] overflow-hidden bg-[#BFE3F5] touch-none select-none">
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 50, near: 0.1, far: 200 }}>
        <Scene
          pets={pets}
          style={style}
          color={color}
          emote={emote}
          nearId={nearId}
          onNear={setNearId}
          onSelect={select}
        />
      </Canvas>

      {!started && (
        <StartScreen style={style} color={color} setStyle={setStyle} setColor={setColor} onStart={() => setStarted(true)} />
      )}

      {started && (
        <>
          {/* 이모티콘 */}
          <div className="absolute top-3 left-3 z-10 flex gap-1.5">
            {EMOTES.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmote({ emoji: e, n: Date.now() })}
                aria-label={`이모티콘 ${e}`}
                className="w-10 h-10 rounded-2xl bg-white/85 border border-[#EBDCCF] text-xl hover:scale-110 transition-transform"
              >
                {e}
              </button>
            ))}
          </div>

          {/* 가까이 가면 뜨는 안내 */}
          {nearId && !selected && (
            <button
              type="button"
              onClick={() => select(nearId)}
              className="hover-lift absolute left-1/2 -translate-x-1/2 bottom-32 sm:bottom-10 z-10 px-5 py-3 rounded-2xl bg-[#FFD166] text-[#38281F] font-bold shadow-warm animate-pop-in"
            >
              <span className="hidden sm:inline">[E] </span>
              {pets.find((p) => p.id === nearId)?.name} 만나기
            </button>
          )}

          {/* 모바일 조작 */}
          <div className="absolute left-4 bottom-4 z-10 sm:hidden">
            <Joystick />
          </div>
          <button
            type="button"
            onClick={() => {
              controls.jump = true;
            }}
            className="absolute right-4 bottom-4 z-10 sm:hidden w-16 h-16 rounded-full bg-[#E87A5D] text-white font-bold shadow-md active:scale-95"
          >
            점프
          </button>

          {selected && (
            <PetPanel
              pet={selected}
              stats={stats[selected.id]}
              onClose={() => select(null)}
              onTreat={onTreat}
              onPat={onPat}
            />
          )}
        </>
      )}
    </div>
  );
}
