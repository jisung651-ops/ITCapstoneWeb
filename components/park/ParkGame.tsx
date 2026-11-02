'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Group } from 'three';
import confetti from 'canvas-confetti';
import { addPats, giveTreat } from '@/lib/actions';
import { soundEffects } from '@/lib/audio';
import { Avatar, type AvatarHandle, type AvatarStyle } from './Avatar';
import { GuideNpc, NpcAnimal } from './Animals';
import { GuidePanel, RacePanel } from './InfoPanels';
import { Label } from './Label';
import { Minimap, type MinimapMarker } from './Minimap';
import { BeachWorld, Portal, Race, RaceGate, RaceWorld, Shells } from './Maps';
import { COLORS, Joystick, PetPanel, StartScreen } from './Panels';
import { MAPS, MAP_ORDER, SHELL_TOTAL, type MapDef, type MapId } from './mapdefs';
import { controls, resetControls, resetWorld, world } from './controls';
import { FOUNTAIN_RADIUS, Park, PetStand, standPositions, type ParkPet } from './World';

const EMOTES = ['👋', '😊', '❤️', '🎉'];
const PET_NEAR = 3.6;
const NPC_NEAR = 3.4;

interface Target {
  key: string;
  x: number;
  z: number;
  r: number;
}

interface SceneProps {
  map: MapDef;
  from: MapId | null;
  pets: ParkPet[];
  style: AvatarStyle;
  color: string;
  emote: { emoji: string; n: number } | null;
  nearKey: string | null;
  onNear: (key: string | null) => void;
  onSelect: (key: string) => void;
  onTravel: (to: MapId) => void;
  onShells: (n: number) => void;
  race: {
    run: number;
    cheerId: number | null;
    onCountdown: (n: number | null) => void;
    onDone: (order: number[]) => void;
  };
}

/** 플레이어 이동 + 카메라 추적 + 맵별 배치 */
function Scene({ map, from, pets, style, color, emote, nearKey, onNear, onSelect, onTravel, onShells, race }: SceneProps) {
  const avatar = useRef<AvatarHandle>(null);
  const moving = useRef(false);
  const spawn = map.spawnFrom[from ?? 'plaza'] ?? map.spawn;
  const pos = useRef({ x: spawn[0], z: spawn[1] });
  const heading = useRef(Math.PI);
  const vy = useRef(0);
  const y = useRef(0);
  const born = useRef(0);
  const nearRef = useRef<string | null>(null);
  const traveled = useRef(false);
  const camTarget = useMemo(() => new Vector3(), []);
  const { camera } = useThree();
  const stands = useMemo(() => (map.id === 'plaza' ? standPositions(pets.length) : []), [map.id, pets.length]);

  const targets = useMemo<Target[]>(() => {
    const list: Target[] = pets.flatMap((p, i) =>
      map.id === 'plaza' ? [{ key: `pet:${p.id}`, x: stands[i][0], z: stands[i][1], r: PET_NEAR }] : [],
    );
    list.push({ key: 'guide', x: map.guide[0], z: map.guide[1], r: NPC_NEAR });
    if (map.gate) list.push({ key: 'gate', x: map.gate[0], z: map.gate[1], r: NPC_NEAR });
    return list;
  }, [map, pets, stands]);

  useEffect(() => {
    born.current = performance.now();
    camera.position.set(spawn[0], map.cam[0], spawn[1] + map.cam[1]);
    return () => resetWorld();
  }, [camera, spawn, map]);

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

    // 광장의 분수는 통과하지 못하고, 맵 바깥으로도 나가지 못한다
    const r = Math.hypot(pos.current.x, pos.current.z);
    if (map.id === 'plaza' && r < FOUNTAIN_RADIUS + 0.5 && r > 0) {
      pos.current.x *= (FOUNTAIN_RADIUS + 0.5) / r;
      pos.current.z *= (FOUNTAIN_RADIUS + 0.5) / r;
    } else if (r > map.radius) {
      pos.current.x *= map.radius / r;
      pos.current.z *= map.radius / r;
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
    world.player.x = pos.current.x;
    world.player.z = pos.current.z;
    world.player.heading = heading.current;

    // 카메라: 플레이어 뒤쪽 위에서 부드럽게 따라간다
    camTarget.set(pos.current.x, map.cam[0], pos.current.z + map.cam[1]);
    camera.position.lerp(camTarget, 1 - Math.exp(-5 * dt));
    camera.lookAt(pos.current.x, 1.2, pos.current.z - map.cam[2]);

    // 가장 가까운 만날 수 있는 대상
    let best: string | null = null;
    let bestDist = Infinity;
    for (const t of targets) {
      const d = Math.hypot(t.x - pos.current.x, t.z - pos.current.z);
      if (d < t.r && d < bestDist) {
        bestDist = d;
        best = t.key;
      }
    }
    if (best !== nearRef.current) {
      nearRef.current = best;
      onNear(best);
    }

    // 포털에 닿으면 이동한다 (막 도착했을 때는 잠깐 무시)
    if (!traveled.current && performance.now() - born.current > 1500) {
      for (const p of map.portals) {
        if (Math.hypot(p.pos[0] - pos.current.x, p.pos[1] - pos.current.z) < 1.8) {
          traveled.current = true;
          onTravel(p.to);
          break;
        }
      }
    }
  });

  return (
    <>
      <color attach="background" args={[map.sky]} />
      <fog attach="fog" args={[map.fog, 45, 110]} />
      <hemisphereLight args={['#FFFFFF', '#9AD18A', 0.9]} />
      <directionalLight
        position={[20, 35, 15]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-camera-far={130}
      />

      {map.id === 'plaza' && <Park />}
      {map.id === 'race' && <RaceWorld />}
      {map.id === 'beach' && <BeachWorld />}

      {map.id === 'plaza' &&
        pets.map((p, i) => (
          <PetStand
            key={p.id}
            pet={p}
            position={stands[i]}
            near={nearKey === `pet:${p.id}`}
            onSelect={() => onSelect(`pet:${p.id}`)}
          />
        ))}
      {map.id === 'race' && map.gate && (
        <>
          <RaceGate pos={map.gate} near={nearKey === 'gate'} />
          <Race run={race.run} cheerId={race.cheerId} onCountdown={race.onCountdown} onDone={race.onDone} />
        </>
      )}
      {map.id === 'beach' && <Shells playerPos={pos} onCount={onShells} />}

      {map.portals.map((p) => (
        <Portal key={p.to} pos={p.pos} label={p.label} color={p.color} />
      ))}
      <GuideNpc pos={map.guide} playerPos={pos} near={nearKey === 'guide'} onSelect={() => onSelect('guide')} />
      {map.npcs.map((n, i) => (
        <NpcAnimal
          key={`${map.id}-${i}`}
          kind={n.kind}
          start={n.start}
          seed={101 + i * 37}
          playerPos={pos}
          wander={map.wander}
        />
      ))}

      <Avatar ref={avatar} style={style} color={color} movingRef={moving} />
      {emote && <EmoteBubble key={emote.n} emoji={emote.emoji} pos={pos} yRef={y} />}
    </>
  );
}

/** 아바타 머리 위에 떠올랐다 사라지는 이모티콘 */
function EmoteBubble({
  emoji,
  pos,
  yRef,
}: {
  emoji: string;
  pos: React.MutableRefObject<{ x: number; z: number }>;
  yRef: React.MutableRefObject<number>;
}) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    ref.current?.position.set(pos.current.x, yRef.current + 2.8, pos.current.z);
  });
  return (
    <group ref={ref}>
      <Label position={[0, 0, 0]} text={emoji} size={1} fontPx={96} />
    </group>
  );
}

function targetLabel(key: string, pets: ParkPet[]) {
  if (key === 'guide') return '길잡이 토리와 이야기하기';
  if (key === 'gate') return '🏁 레이스 시작하기';
  const pet = pets.find((p) => `pet:${p.id}` === key);
  return pet ? `${pet.name} 만나기` : '';
}

export default function ParkGame({ pets }: { pets: ParkPet[] }) {
  const [started, setStarted] = useState(false);
  const [style, setStyle] = useState<AvatarStyle>('block');
  const [color, setColor] = useState(COLORS[0]);
  const [mapId, setMapId] = useState<MapId>('plaza');
  const [from, setFrom] = useState<MapId | null>(null);
  const [fading, setFading] = useState(false);
  const [nearKey, setNearKey] = useState<string | null>(null);
  const [panel, setPanel] = useState<string | null>(null);
  const [emote, setEmote] = useState<{ emoji: string; n: number } | null>(null);
  const [stats, setStats] = useState<Record<string, { treats: number; pats: number }>>(() =>
    Object.fromEntries(pets.map((p) => [p.id, { treats: p.treat_count, pats: p.pat_count }])),
  );

  // 레이스
  const [run, setRun] = useState(0);
  const [cheerId, setCheerId] = useState<number | null>(null);
  const [racePhase, setRacePhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [raceOrder, setRaceOrder] = useState<number[] | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  // 해변
  const [shells, setShells] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);

  const map = MAPS[mapId];
  const pendingPats = useRef<{ id: string; count: number } | null>(null);
  const patTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cheerRef = useRef<number | null>(null);
  const traveling = useRef(false);
  const allShells = useRef(false);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const selectedPet = panel?.startsWith('pet:') ? (pets.find((p) => `pet:${p.id}` === panel) ?? null) : null;

  const flushPats = useCallback(() => {
    if (patTimer.current) clearTimeout(patTimer.current);
    patTimer.current = null;
    const pending = pendingPats.current;
    pendingPats.current = null;
    if (pending && pending.count > 0) void addPats(pending.id, pending.count);
  }, []);
  useEffect(() => () => flushPats(), [flushPats]);

  const openPanel = useCallback(
    (key: string | null) => {
      flushPats();
      setPanel(key);
    },
    [flushPats],
  );

  const travel = useCallback(
    (to: MapId) => {
      if (traveling.current || to === mapId) return;
      traveling.current = true;
      setFading(true);
      later(() => {
        flushPats();
        setFrom(mapId);
        setMapId(to);
        setPanel(null);
        setNearKey(null);
        setRun(0);
        setRacePhase('idle');
        setRaceOrder(null);
        setCountdown(null);
        setShells(0);
        allShells.current = false;
        resetControls();
        setFading(false);
        traveling.current = false;
      }, 280);
    },
    [mapId, later, flushPats],
  );

  const onShells = useCallback(
    (n: number) => {
      setShells(n);
      if (n > 0) soundEffects.playChime();
      if (n === SHELL_TOTAL && !allShells.current) {
        allShells.current = true;
        confetti({ particleCount: 140, spread: 100, origin: { y: 0.6 } });
        setEmote({ emoji: '🎉', n: Date.now() });
        setBanner('🐚 조개를 모두 모았어요! 대단해요!');
        later(() => setBanner(null), 4000);
      }
    },
    [later],
  );

  const onCountdown = useCallback(
    (n: number | null) => {
      setCountdown(n);
      if (n === 0) {
        soundEffects.playSparkle();
        later(() => setCountdown(null), 900);
      } else if (n !== null) {
        soundEffects.playPop();
      }
    },
    [later],
  );

  const onRaceDone = useCallback(
    (order: number[]) => {
      setRaceOrder(order);
      setRacePhase('done');
      if (cheerRef.current === order[0]) {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
        soundEffects.playSparkle();
      }
      later(() => setPanel('gate'), 1200);
    },
    [later],
  );

  const startRace = () => {
    if (racePhase === 'running') return;
    setRaceOrder(null);
    setRacePhase('running');
    setPanel(null);
    setRun((r) => r + 1);
  };

  useEffect(() => {
    if (!started) return;
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ') {
        e.preventDefault();
        controls.jump = true;
      } else if (k === 'e') {
        if (nearKey) openPanel(nearKey);
      } else if (k === 'escape') {
        openPanel(null);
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
  }, [started, nearKey, openPanel]);

  const onTreat = (emoji: string, soundType: 'pop' | 'chime' | 'sparkle' | 'purr') => {
    const pet = selectedPet;
    if (!pet) return;
    if (soundType === 'pop') soundEffects.playPop();
    else if (soundType === 'chime') soundEffects.playChime();
    else if (soundType === 'sparkle') soundEffects.playSparkle();
    else soundEffects.playPurr();
    confetti({ particleCount: 40, spread: 70, origin: { y: 0.75 }, colors: ['#E87A5D', '#FFD166', '#06D6A0'] });
    setStats((s) => ({ ...s, [pet.id]: { ...s[pet.id], treats: s[pet.id].treats + 1 } }));
    setEmote({ emoji, n: Date.now() });
    if (!pet.demo) void giveTreat(pet.id, false);
  };

  const onPat = () => {
    const pet = selectedPet;
    if (!pet) return;
    soundEffects.playPurr();
    setStats((s) => ({ ...s, [pet.id]: { ...s[pet.id], pats: s[pet.id].pats + 1 } }));
    if (pet.demo) return;
    // 쓰다듬기는 모아서 한 번에 보낸다 (연타해도 요청이 폭주하지 않게)
    const cur = pendingPats.current;
    pendingPats.current = { id: pet.id, count: (cur?.id === pet.id ? cur.count : 0) + 1 };
    if (patTimer.current) clearTimeout(patTimer.current);
    patTimer.current = setTimeout(flushPats, 1200);
  };

  const race = useMemo(
    () => ({ run, cheerId, onCountdown, onDone: onRaceDone }),
    [run, cheerId, onCountdown, onRaceDone],
  );

  const markers = useMemo<MinimapMarker[]>(() => {
    const list: MinimapMarker[] = map.portals.map((p) => ({
      x: p.pos[0],
      z: p.pos[1],
      color: p.color,
      text: MAPS[p.to].emoji,
    }));
    list.push({ x: map.guide[0], z: map.guide[1], color: '#F2B84B', text: '🦊' });
    if (map.gate) list.push({ x: map.gate[0], z: map.gate[1], color: '#38281F', text: '🏁' });
    if (map.id === 'plaza') {
      standPositions(pets.length).forEach(([x, z], i) =>
        list.push({ x, z, color: pets[i].species === 'dog' ? '#E87A5D' : '#7B8FD6' }),
      );
    }
    return list;
  }, [map, pets]);

  return (
    <div className="relative w-full h-[calc(100svh-3.75rem)] overflow-hidden bg-[#BFE3F5] touch-none select-none">
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 50, near: 0.1, far: 200 }}>
        <Scene
          key={mapId}
          map={map}
          from={from}
          pets={pets}
          style={style}
          color={color}
          emote={emote}
          nearKey={nearKey}
          onNear={setNearKey}
          onSelect={openPanel}
          onTravel={travel}
          onShells={onShells}
          race={race}
        />
      </Canvas>

      {!started && (
        <StartScreen style={style} color={color} setStyle={setStyle} setColor={setColor} onStart={() => setStarted(true)} />
      )}

      {started && (
        <>
          {/* 왼쪽 위: 이모티콘 + 맵 이동 */}
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
            <div className="flex gap-1.5">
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
            <div className="flex gap-1.5">
              {MAP_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => travel(id)}
                  aria-label={`맵 이동: ${MAPS[id].name}`}
                  aria-pressed={id === mapId}
                  title={MAPS[id].name}
                  className={`w-10 h-10 rounded-2xl border text-xl transition-transform hover:scale-110 ${
                    id === mapId ? 'bg-[#FFD166] border-[#E8B93A]' : 'bg-white/85 border-[#EBDCCF]'
                  }`}
                >
                  {MAPS[id].emoji}
                </button>
              ))}
            </div>
          </div>

          {/* 위 가운데: 지금 있는 맵 */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 pointer-events-none">
            <span className="px-4 py-1.5 rounded-full bg-white/90 border border-[#EBDCCF] text-sm font-bold text-[#38281F] shadow-sm whitespace-nowrap">
              {map.emoji} {map.name}
            </span>
            {mapId === 'beach' && (
              <span className="px-3 py-1 rounded-full bg-[#FFE3EB] border border-[#FFC2D3] text-xs font-bold text-[#C0446A]">
                🐚 {shells}/{SHELL_TOTAL}
              </span>
            )}
            {banner && (
              <span className="animate-pop-in px-4 py-2 rounded-2xl bg-[#FFD166] text-sm font-bold text-[#38281F] shadow-warm">
                {banner}
              </span>
            )}
          </div>

          {/* 레이스 카운트다운 */}
          {countdown !== null && (
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <span
                key={countdown}
                className="animate-pop-in font-hand text-[8rem] font-bold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              >
                {countdown === 0 ? 'GO!' : countdown}
              </span>
            </div>
          )}

          {/* 가까이 가면 뜨는 안내 */}
          {nearKey && !panel && (
            <button
              type="button"
              onClick={() => openPanel(nearKey)}
              className="hover-lift absolute left-1/2 -translate-x-1/2 bottom-32 sm:bottom-10 z-10 px-5 py-3 rounded-2xl bg-[#FFD166] text-[#38281F] font-bold shadow-warm animate-pop-in"
            >
              <span className="hidden sm:inline">[E] </span>
              {targetLabel(nearKey, pets)}
            </button>
          )}

          <Minimap map={map} markers={markers} />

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

          {selectedPet && (
            <PetPanel
              pet={selectedPet}
              stats={stats[selectedPet.id]}
              onClose={() => openPanel(null)}
              onTreat={onTreat}
              onPat={onPat}
            />
          )}
          {panel === 'guide' && <GuidePanel map={map} shells={shells} onClose={() => openPanel(null)} onTravel={travel} />}
          {panel === 'gate' && (
            <RacePanel
              phase={racePhase}
              cheerId={cheerId}
              order={raceOrder}
              onCheer={(id) => {
                cheerRef.current = id;
                setCheerId(id);
              }}
              onStart={startRace}
              onClose={() => openPanel(null)}
            />
          )}
        </>
      )}

      {/* 맵을 옮길 때 잠깐 화면을 가린다 */}
      <div
        aria-hidden
        className={`absolute inset-0 z-40 bg-[#FAF7F2] pointer-events-none transition-opacity duration-300 ${fading ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
