'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Group } from 'three';
import confetti from 'canvas-confetti';
import { addPats, giveTreat } from '@/lib/actions';
import { soundEffects } from '@/lib/audio';
import { Avatar, type AvatarHandle, type AvatarStyle } from './Avatar';
import { GuideNpc, NPC_STYLE, NpcAnimal, type NpcKind } from './Animals';
import { mapColliders, resolveCollisions } from './colliders';
import { AppleTrees, BeachFun, CoinToss, useCmd, type BeachStat, type Cmd } from './Extras';
import { CoinPanel, ExchangePanel, GuidePanel, RacePanel } from './InfoPanels';
import { Label } from './Label';
import { Merchant } from './Merchant';
import { ShopPanel } from './ShopPanel';
import { SHOP_BY_ID, type Outfit } from './shop';
import { Minimap, type MinimapMarker } from './Minimap';
import { BeachWorld, LAPS, Portal, Race, RaceGate, RaceWorld, Shells, type RaceResult } from './Maps';
import { COLORS, Joystick, PetPanel, StartScreen } from './Panels';
import { RaceHud, RaceTouchControls } from './RaceHud';
import { APPLE_TREES, BENCHES, MAPS, MAP_ORDER, type MapDef, type MapId } from './mapdefs';
import { addCrabs, addShells, settleRace, useWallet, type RaceSettlement } from './wallet';
import { controls, resetControls, resetWorld, world } from './controls';
import { Park, PetStand, standPositions, type ParkPet } from './World';

const EMOTES = ['👋', '😊', '❤️', '🎉'];
const PET_NEAR = 3.6;
const NPC_NEAR = 3.4;
const CRITTER_NEAR = 2.8;
const WALK_SPEED = 6;
const BUFF_SPEED = 9.5;
const PLAYER_RADIUS = 0.45;
/** 의자 앉는 면 높이와, 아바타 엉덩이 높이 */
const SEAT_Y = 0.56;
const HIP_Y = { block: 0.62, round: 0.34 } as const;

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
  outfit: Outfit;
  emote: { emoji: string; n: number } | null;
  nearKey: string | null;
  panel: string | null;
  npcFocusKey: string | null;
  cmd: Cmd | null;
  coin: Cmd | null;
  onNear: (key: string | null) => void;
  onSelect: (key: string) => void;
  onTravel: (to: MapId) => void;
  onShellPick: () => void;
  onBuff: (until: number) => void;
  onBeachStat: (kind: BeachStat, n: number) => void;
  race: {
    run: number;
    controlId: number;
    abort: number;
    onCountdown: (n: number | null) => void;
    onDone: (result: RaceResult) => void;
  };
}

/** 플레이어 이동 + 카메라 추적 + 맵별 배치 */
function Scene({
  map,
  from,
  pets,
  style,
  color,
  outfit,
  emote,
  nearKey,
  panel,
  npcFocusKey,
  cmd,
  coin,
  onNear,
  onSelect,
  onTravel,
  onShellPick,
  onBuff,
  onBeachStat,
  race,
}: SceneProps) {
  const avatar = useRef<AvatarHandle>(null);
  const moving = useRef(false);
  const sitting = useRef(false);
  const spawn = map.spawnFrom[from ?? 'plaza'] ?? map.spawn;
  const pos = useRef({ x: spawn[0], z: spawn[1] });
  const heading = useRef(Math.PI);
  const vy = useRef(0);
  const y = useRef(0);
  const born = useRef(0);
  const nearRef = useRef<string | null>(null);
  const traveled = useRef(false);
  const wasRacing = useRef(false);
  const camTarget = useMemo(() => new Vector3(), []);
  const { camera } = useThree();
  const takeCmd = useCmd(cmd);
  const stands = useMemo(() => (map.id === 'plaza' ? standPositions(pets.length) : []), [map.id, pets.length]);
  const colliders = useMemo(() => mapColliders(map, stands), [map, stands]);
  const focusPetKey = panel && panel.startsWith('pet:') ? panel : null;
  const focusStand = focusPetKey ? stands[pets.findIndex((p) => `pet:${p.id}` === focusPetKey)] : undefined;
  // 장식용 동물들이 매 프레임 자기 좌표를 써 두는 곳 — 근접 판정과 카메라 포커스에 쓴다
  const critterPos = useMemo(() => map.npcs.map(() => ({ current: { x: 0, z: 0 } })), [map.npcs]);
  const focusCritterIdx = npcFocusKey?.startsWith('npc:') ? Number(npcFocusKey.slice(4)) : null;
  const focusCritter = focusCritterIdx !== null ? critterPos[focusCritterIdx]?.current : undefined;

  const targets = useMemo<Target[]>(() => {
    const list: Target[] = [];
    if (map.id === 'plaza') {
      pets.forEach((p, i) => list.push({ key: `pet:${p.id}`, x: stands[i][0], z: stands[i][1], r: PET_NEAR }));
      BENCHES.forEach((b, i) => list.push({ key: `bench:${i}`, x: b.x, z: b.z, r: 2.4 }));
      APPLE_TREES.forEach(([x, z], i) => list.push({ key: `tree:${i}`, x, z, r: 3 }));
      list.push({ key: 'fountain', x: 0, z: 0, r: 5.6 });
    }
    if (map.id === 'beach' && map.castle) list.push({ key: 'castle', x: map.castle[0], z: map.castle[1], r: 4.2 });
    if (map.id === 'beach' && map.merchant) list.push({ key: 'merchant', x: map.merchant[0], z: map.merchant[1], r: 3.8 });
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
    const racing = world.race.active;

    // 의자에 앉기
    const c = takeCmd();
    if (c && c.key.startsWith('bench:') && !racing) {
      const b = BENCHES[Number(c.key.slice(6))];
      if (b) {
        pos.current.x = b.x;
        pos.current.z = b.z;
        heading.current = b.rot;
        sitting.current = true;
        vy.current = 0;
        y.current = 0;
        soundEffects.playPop();
      }
    }

    const { keys, joy } = controls;
    const pressed = (...ks: string[]) => (ks.some((k) => keys.has(k)) ? 1 : 0);
    const ix = joy.x + pressed('arrowright', 'd') - pressed('arrowleft', 'a');
    const iz = joy.y + pressed('arrowdown', 's') - pressed('arrowup', 'w');
    const len = Math.hypot(ix, iz);

    // 레이스 중에는 내 아바타 대신 조종하는 동물이 움직인다
    if (racing) {
      moving.current = false;
    } else if (focusPetKey || npcFocusKey) {
      // 동물과 교감 중에는 카메라가 그 자리에 고정되므로 이동을 멈춘다
      moving.current = false;
    } else if (sitting.current) {
      moving.current = false;
      if (len > 0.1 || controls.jump) {
        // 움직이거나 점프하면 일어나서 의자 앞으로 한 걸음 나온다
        sitting.current = false;
        pos.current.x += Math.sin(heading.current) * 1.1;
        pos.current.z += Math.cos(heading.current) * 1.1;
        controls.jump = false;
      }
    } else {
      moving.current = len > 0.1;
      if (moving.current) {
        const nx = ix / Math.max(len, 1);
        const nz = iz / Math.max(len, 1);
        const speed = performance.now() < controls.speedUntil ? BUFF_SPEED : WALK_SPEED;
        pos.current.x += nx * speed * dt;
        pos.current.z += nz * speed * dt;
        const want = Math.atan2(nx, nz);
        let diff = want - heading.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        heading.current += diff * Math.min(1, dt * 12);
      }
      // 고정 물체는 통과하지 못하고, 맵 바깥으로도 나가지 못한다
      resolveCollisions(pos.current, colliders, PLAYER_RADIUS);
      const r = Math.hypot(pos.current.x, pos.current.z);
      if (r > map.radius) {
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
    }

    // 레이스가 끝나면 출발 신호기 옆으로 돌아온다
    if (wasRacing.current && !racing && map.gate) {
      pos.current.x = map.gate[0] + 2.5;
      pos.current.z = map.gate[1] + 2.5;
    }
    wasRacing.current = racing;

    const g = avatar.current?.group;
    if (g) {
      g.visible = !racing;
      const baseY = sitting.current ? SEAT_Y - HIP_Y[style] : y.current;
      g.position.set(pos.current.x, baseY, pos.current.z);
      g.rotation.y = heading.current;
    }
    world.player.x = pos.current.x;
    world.player.z = pos.current.z;
    world.player.heading = heading.current;

    // 카메라: 평소에는 플레이어 뒤쪽 위, 레이스 중에는 달리는 동물 바로 뒤,
    // 동물과 교감 중에는 그 동물 쪽으로 바짝 당겨서 1:1로 마주하는 느낌을 준다
    const focusPoint = focusStand ? { x: focusStand[0], z: focusStand[1] } : (focusCritter ?? null);
    if (racing) {
      const r = world.race;
      camTarget.set(r.x - r.dx * 9, 5.2 + r.y * 0.5, r.z - r.dz * 9);
      camera.position.lerp(camTarget, 1 - Math.exp(-7 * dt));
      camera.lookAt(r.x + r.dx * 6, 1.0, r.z + r.dz * 6);
    } else if (focusPoint) {
      const dx = focusPoint.x - pos.current.x;
      const dz = focusPoint.z - pos.current.z;
      const dlen = Math.max(0.001, Math.hypot(dx, dz));
      const ux = dx / dlen;
      const uz = dz / dlen;
      camTarget.set(focusPoint.x + ux * 2.4, 2.0, focusPoint.z + uz * 2.4);
      camera.position.lerp(camTarget, 1 - Math.exp(-7.5 * dt));
      camera.lookAt(focusPoint.x, 1.3, focusPoint.z);
    } else {
      camTarget.set(pos.current.x, map.cam[0], pos.current.z + map.cam[1]);
      camera.position.lerp(camTarget, 1 - Math.exp(-5 * dt));
      camera.lookAt(pos.current.x, 1.2, pos.current.z - map.cam[2]);
    }

    // 가장 가까운 만날 수 있는 대상 (장식용 동물은 돌아다니므로 매 프레임 따로 확인한다)
    let best: string | null = null;
    let bestDist = Infinity;
    if (!racing) {
      for (const t of targets) {
        const d = Math.hypot(t.x - pos.current.x, t.z - pos.current.z);
        if (d < t.r && d < bestDist) {
          bestDist = d;
          best = t.key;
        }
      }
      critterPos.forEach((ref, i) => {
        const d = Math.hypot(ref.current.x - pos.current.x, ref.current.z - pos.current.z);
        if (d < CRITTER_NEAR && d < bestDist) {
          bestDist = d;
          best = `npc:${i}`;
        }
      });
      // 반경 경계에서 가까움/멀어짐이 깜빡이지 않도록, 이미 잡고 있는 대상은 조금 더 멀어질 때까지 유지한다
      const cur = nearRef.current;
      if (cur && cur !== best) {
        let d: number | null = null;
        let r = PET_NEAR;
        if (cur.startsWith('npc:')) {
          const ref = critterPos[Number(cur.slice(4))];
          if (ref) {
            d = Math.hypot(ref.current.x - pos.current.x, ref.current.z - pos.current.z);
            r = CRITTER_NEAR;
          }
        } else {
          const t = targets.find((k) => k.key === cur);
          if (t) {
            d = Math.hypot(t.x - pos.current.x, t.z - pos.current.z);
            r = t.r;
          }
        }
        if (d !== null && d < r + 0.9 && (best === null || d <= bestDist + 0.8)) {
          best = cur;
          bestDist = d;
        }
      }
    }
    if (best !== nearRef.current) {
      nearRef.current = best;
      onNear(best);
    }

    // 포털에 닿으면 이동한다 (막 도착했을 때는 잠깐 무시)
    if (!racing && !traveled.current && performance.now() - born.current > 1500) {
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

      {map.id === 'plaza' && (
        <>
          {pets.map((p, i) => (
            <PetStand
              key={p.id}
              pet={p}
              position={stands[i]}
              near={nearKey === `pet:${p.id}`}
              onSelect={() => onSelect(`pet:${p.id}`)}
            />
          ))}
          <AppleTrees trees={APPLE_TREES} cmd={cmd} playerPos={pos} onBuff={onBuff} />
          <CoinToss toss={coin} playerPos={pos} />
        </>
      )}
      {map.id === 'race' && map.gate && (
        <>
          <RaceGate pos={map.gate} near={nearKey === 'gate'} />
          <Race
            run={race.run}
            controlId={race.controlId}
            abort={race.abort}
            onCountdown={race.onCountdown}
            onDone={race.onDone}
          />
        </>
      )}
      {map.id === 'beach' && (
        <>
          <Shells playerPos={pos} onPick={onShellPick} />
          {map.merchant && (
            <Merchant pos={map.merchant} playerPos={pos} near={nearKey === 'merchant'} onSelect={() => onSelect('merchant')} />
          )}
          {map.castle && <BeachFun castle={map.castle} playerPos={pos} cmd={cmd} onStat={onBeachStat} />}
        </>
      )}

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
          colliders={colliders}
          posRef={critterPos[i]}
          active={npcFocusKey === `npc:${i}`}
        />
      ))}

      <Avatar ref={avatar} style={style} color={color} outfit={outfit} movingRef={moving} sittingRef={sitting} />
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

function targetLabel(key: string, pets: ParkPet[], npcs: { kind: NpcKind }[], npcFocusKey: string | null) {
  if (key === 'guide') return '길잡이 토리와 이야기하기';
  if (key === 'gate') return '🏁 레이스 시작하기';
  if (key === 'fountain') return '🪙 동전 던지기';
  if (key === 'castle') return '🏰 모래성 쌓기';
  if (key === 'merchant') return '🐢 크레딧 교환하기';
  if (key.startsWith('bench:')) return '의자에 앉기';
  if (key.startsWith('tree:')) return '🍎 나무 흔들기';
  if (key.startsWith('npc:')) {
    const kind = npcs[Number(key.slice(4))]?.kind;
    const emoji = kind ? NPC_STYLE[kind].emoji : '🐾';
    return key === npcFocusKey ? `${emoji} 인사 마치기` : `${emoji} 가까이서 인사하기`;
  }
  const pet = pets.find((p) => `pet:${p.id}` === key);
  return pet ? `${pet.name} 만나기` : '';
}

/** 패널을 열지 않고 바로 동작하는 대상인지 */
function isInstant(key: string) {
  return key.startsWith('bench:') || key.startsWith('tree:') || key === 'castle';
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
  /** 장식용 동물과 교감 중인지("npc:i"). 다시 상호작용키를 누르면 풀린다 */
  const [npcFocusKey, setNpcFocusKey] = useState<string | null>(null);
  const [cmd, setCmd] = useState<Cmd | null>(null);
  const [coin, setCoin] = useState<Cmd | null>(null);
  const [emote, setEmote] = useState<{ emoji: string; n: number } | null>(null);
  const [stats, setStats] = useState<Record<string, { treats: number; pats: number }>>(() =>
    Object.fromEntries(pets.map((p) => [p.id, { treats: p.treat_count, pats: p.pat_count }])),
  );
  const [buff, setBuff] = useState(false);

  // 레이스
  const [run, setRun] = useState(0);
  const [abort, setAbort] = useState(0);
  const [controlId, setControlId] = useState(0);
  const [racePhase, setRacePhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [raceResult, setRaceResult] = useState<RaceResult | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  // 해변
  const [settlement, setSettlement] = useState<RaceSettlement | null>(null);
  const wallet = useWallet();
  const [beach, setBeach] = useState({ goals: 0, crabs: 0, castle: 0 });
  const [banner, setBanner] = useState<string | null>(null);

  const map = MAPS[mapId];
  // 기본 이모티콘 + 상점에서 산 이모티콘
  const emotes = [
    ...EMOTES,
    ...wallet.owned.flatMap((id) => (SHOP_BY_ID[id]?.slot === 'emote' ? [SHOP_BY_ID[id].emoji] : [])),
  ];
  const racing = racePhase === 'running';
  const pendingPats = useRef<{ id: string; count: number } | null>(null);
  const patTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const buffTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const traveling = useRef(false);
  const cmdN = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach(clearTimeout);
      if (buffTimer.current) clearTimeout(buffTimer.current);
    };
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

  /** 교감 중인 장식 동물(있다면)과 패널을 모두 닫는다 */
  const closeAll = useCallback(() => {
    openPanel(null);
    setNpcFocusKey(null);
  }, [openPanel]);

  /** 대상에 다가가 E를 눌렀을 때: 장식 동물은 교감 토글, 그 외엔 바로 동작하거나 패널을 연다 */
  const activate = useCallback(
    (key: string) => {
      if (key.startsWith('npc:')) {
        setNpcFocusKey((cur) => (cur === key ? null : key));
        return;
      }
      if (isInstant(key)) {
        cmdN.current += 1;
        setCmd({ key, n: cmdN.current });
      } else {
        openPanel(key);
      }
    },
    [openPanel],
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
        setNpcFocusKey(null);
        setNearKey(null);
        setCmd(null);
        setCoin(null);
        setRun(0);
        setAbort(0);
        setRacePhase('idle');
        setRaceResult(null);
        setCountdown(null);
        setSettlement(null);
        setBeach({ goals: 0, crabs: 0, castle: 0 });
        resetControls();
        setFading(false);
        traveling.current = false;
      }, 280);
    },
    [mapId, later, flushPats],
  );

  const onShellPick = useCallback(() => {
    addShells(1);
    soundEffects.playChime();
  }, []);

  const onBeachStat = useCallback(
    (kind: BeachStat, n: number) => {
      setBeach((b) => ({ ...b, [kind === 'goal' ? 'goals' : kind === 'crab' ? 'crabs' : 'castle']: n }));
      if (kind === 'goal') {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
        soundEffects.playSparkle();
        setBanner(`⚽ 골! 지금까지 ${n}골`);
        later(() => setBanner(null), 2500);
      } else if (kind === 'crab') {
        addCrabs(1);
        soundEffects.playPop();
        setBanner(`🦀 잡았다! 지금까지 ${n}마리`);
        later(() => setBanner(null), 1800);
      } else {
        soundEffects.playChime();
        if (n === 5) {
          confetti({ particleCount: 100, spread: 90, origin: { y: 0.6 } });
          setBanner('🏰 모래성 완성!');
          later(() => setBanner(null), 2500);
        }
      }
    },
    [later],
  );

  const onBuff = useCallback(
    (until: number) => {
      setBuff(true);
      soundEffects.playSparkle();
      if (buffTimer.current) clearTimeout(buffTimer.current);
      buffTimer.current = setTimeout(() => setBuff(false), Math.max(0, until - performance.now()));
    },
    [],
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
    (result: RaceResult) => {
      setRaceResult(result);
      setRacePhase('done');
      const rank = result.order.indexOf(result.mine) + 1;
      setSettlement(settleRace(rank, result.hits, result.gaveUp));
      if (!result.gaveUp && result.order[0] === result.mine) {
        confetti({ particleCount: 140, spread: 100, origin: { y: 0.6 } });
        soundEffects.playSparkle();
      }
      later(() => setPanel('gate'), 1000);
    },
    [later],
  );

  const startRace = () => {
    if (racing) return;
    setRaceResult(null);
    setSettlement(null);
    setRacePhase('running');
    setPanel(null);
    setRun((r) => r + 1);
  };

  const onToss = (amount: number) => {
    void amount;
    cmdN.current += 1;
    setCoin({ key: 'coin', n: cmdN.current });
    soundEffects.playPop();
    later(() => soundEffects.playChime(), 950);
    later(() => setEmote({ emoji: '✨', n: Date.now() }), 950);
  };

  // 키보드 핸들러가 항상 최신 값을 읽도록 ref에 담아 둔다.
  // (값이 바뀔 때마다 리스너를 다시 달면 눌러 둔 방향키 입력이 끊겨 조작이 멈춘다)
  const live = useRef({ nearKey, racing, activate, closeAll });
  useEffect(() => {
    live.current = { nearKey, racing, activate, closeAll };
  }, [nearKey, racing, activate, closeAll]);

  useEffect(() => {
    if (!started) return;
    const down = (e: KeyboardEvent) => {
      const { nearKey: near, racing: isRacing, activate: act, closeAll: close } = live.current;
      const k = e.key.toLowerCase();
      if (k === ' ') {
        e.preventDefault();
        controls.jump = true;
      } else if (k === 'e') {
        if (near && !isRacing && !e.repeat) act(near);
      } else if (k === 'escape') {
        close();
      } else {
        controls.keys.add(k);
        // 레이스 중에는 키 입력이 차선 변경과 슬라이딩이 된다 (꾹 눌러도 한 번만)
        if (isRacing && !e.repeat) {
          if (k === 'a' || k === 'arrowleft') controls.lane = 1;
          else if (k === 'd' || k === 'arrowright') controls.lane = -1;
          else if (k === 's' || k === 'arrowdown') controls.slide = true;
        }
        if (isRacing && (k.startsWith('arrow') || k === 's' || k === 'w')) e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => controls.keys.delete(e.key.toLowerCase());
    // 창이 포커스를 잃으면 눌린 키를 모두 놓은 것으로 처리한다 (키가 눌린 채로 남는 것 방지)
    const blur = () => resetControls();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      resetControls();
    };
  }, [started]);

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
    () => ({ run, controlId, abort, onCountdown, onDone: onRaceDone }),
    [run, controlId, abort, onCountdown, onRaceDone],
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
      APPLE_TREES.forEach(([x, z]) => list.push({ x, z, color: '#E5372B', text: '🍎' }));
    }
    if (map.id === 'beach' && map.castle) {
      list.push({ x: map.castle[0], z: map.castle[1], color: '#C99A4F', text: '🏰' });
      if (map.merchant) list.push({ x: map.merchant[0], z: map.merchant[1], color: '#4F9D6A', text: '🐢' });
      list.push({ x: 0, z: -17.5, color: '#38281F', text: '⚽' });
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
          outfit={wallet.equipped}
          emote={emote}
          nearKey={nearKey}
          panel={panel}
          npcFocusKey={npcFocusKey}
          cmd={cmd}
          coin={coin}
          onNear={setNearKey}
          onSelect={activate}
          onTravel={travel}
          onShellPick={onShellPick}
          onBuff={onBuff}
          onBeachStat={onBeachStat}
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
            <div className="flex flex-wrap gap-1.5 max-w-[15.5rem]">
              {emotes.map((e) => (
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
            <button
              type="button"
              onClick={() => openPanel('shop')}
              className="self-start px-3 h-10 rounded-2xl border bg-white/85 border-[#EBDCCF] text-sm font-bold text-[#38281F] hover:scale-105 transition-transform"
            >
              🛍️ 상점
            </button>
          </div>

          {/* 위 가운데: 지금 있는 맵과 진행 상황 */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 pointer-events-none">
            <span className="px-4 py-1.5 rounded-full bg-white/90 border border-[#EBDCCF] text-sm font-bold text-[#38281F] shadow-sm whitespace-nowrap">
              {map.emoji} {map.name}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#FFF3D6] border border-[#F0DBA0] text-xs font-bold text-[#8C6A1F]">
              💰 {wallet.credits} 크레딧
            </span>
            {mapId === 'beach' && (
              <span className="flex flex-wrap justify-center gap-1.5">
                <span className="px-3 py-1 rounded-full bg-[#FFE3EB] border border-[#FFC2D3] text-xs font-bold text-[#C0446A]">
                  🐚 {wallet.shells}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#E6F2FF] border border-[#BFDDF9] text-xs font-bold text-[#2F6FB0]">
                  ⚽ {beach.goals}골
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FFE9E3] border border-[#F8C7BC] text-xs font-bold text-[#B8442B]">
                  🦀 {wallet.crabs}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FFF3D6] border border-[#F0DBA0] text-xs font-bold text-[#8C6A1F]">
                  🏰 {beach.castle}/5
                </span>
              </span>
            )}
            {buff && (
              <span className="animate-pop-in px-3 py-1 rounded-full bg-[#FFE0DC] border border-[#F8B7AE] text-xs font-bold text-[#B8302B]">
                🍎 이동속도 UP!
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
          {nearKey && !panel && !racing && (
            <button
              type="button"
              onClick={() => activate(nearKey)}
              className="hover-lift absolute left-1/2 -translate-x-1/2 bottom-32 sm:bottom-10 z-10 px-5 py-3 rounded-2xl bg-[#FFD166] text-[#38281F] font-bold shadow-warm animate-pop-in"
            >
              <span className="hidden sm:inline">[E] </span>
              {targetLabel(nearKey, pets, map.npcs, npcFocusKey)}
            </button>
          )}

          <Minimap map={map} markers={markers} />

          {racing ? (
            <>
              <RaceHud onGiveUp={() => setAbort((a) => a + 1)} />
              <RaceTouchControls />
            </>
          ) : (
            <>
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
            </>
          )}

          {selectedPet && (
            <PetPanel
              pet={selectedPet}
              stats={stats[selectedPet.id]}
              onClose={() => openPanel(null)}
              onTreat={onTreat}
              onPat={onPat}
            />
          )}
          {panel === 'guide' && <GuidePanel map={map} onClose={() => openPanel(null)} onTravel={travel} />}
          {panel === 'shop' && (
            <ShopPanel
              onClose={() => openPanel(null)}
              onBought={(item) => {
                soundEffects.playSparkle();
                confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
                if (item.slot === 'emote') setEmote({ emoji: item.emoji, n: Date.now() });
                setBanner(`🛍️ ${item.name} 구매!`);
                later(() => setBanner(null), 2200);
              }}
            />
          )}
          {panel === 'fountain' && <CoinPanel onToss={onToss} onClose={() => openPanel(null)} />}
          {panel === 'merchant' && (
            <ExchangePanel
              onClose={() => openPanel(null)}
              onExchanged={(r) => {
                if (r.granted > 0) {
                  confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
                  soundEffects.playSparkle();
                  setBanner(`💰 +${r.granted} 크레딧!`);
                  later(() => setBanner(null), 2200);
                }
              }}
            />
          )}
          {panel === 'gate' && !racing && (
            <RacePanel
              phase={racePhase}
              controlId={controlId}
              result={raceResult}
              settlement={settlement}
              onPick={setControlId}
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

// LAPS는 다른 파일(패널·HUD)과 같은 값을 쓰도록 여기서도 가져와 둔다
export const RACE_LAPS = LAPS;
