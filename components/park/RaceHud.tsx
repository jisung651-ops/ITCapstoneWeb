'use client';

import { useEffect, useState } from 'react';
import { controls, world, type BoardRow } from './controls';
import { LAPS, RACERS } from './Maps';
import { NPC_STYLE, type NpcKind } from './Animals';
import { formatRaceTime } from './InfoPanels';

interface Snapshot {
  board: BoardRow[];
  lap: number;
  time: number;
  stamina: number;
  hit: boolean;
}

function snapshot(): Snapshot {
  const r = world.race;
  return {
    board: r.board,
    lap: r.lap,
    time: r.time,
    stamina: r.stamina,
    hit: performance.now() - r.hitAt < 700,
  };
}

/** 레이스 중 화면에 겹쳐 보이는 순위 보드, 바퀴 수·시간, 힘 게이지, 포기 버튼 */
export function RaceHud({ onGiveUp }: { onGiveUp: () => void }) {
  const [snap, setSnap] = useState<Snapshot>(snapshot);

  // 3D 장면이 쓰는 값을 일정 간격으로만 읽어 와서 화면을 다시 그린다
  useEffect(() => {
    const id = setInterval(() => setSnap(snapshot()), 120);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      {/* 순위 보드 */}
      <div className="absolute z-10 right-3 top-[7.5rem] sm:top-3 sm:right-[11.5rem] w-44 sm:w-52 rounded-2xl bg-white/90 border border-[#EBDCCF] shadow-warm p-2.5 pointer-events-none">
        <p className="text-[11px] font-bold text-[#C4552E] mb-1.5">
          🏁 순위 · {snap.lap}/{LAPS}바퀴 · {formatRaceTime(snap.time)}
        </p>
        <ol className="space-y-1">
          {snap.board.map((row, i) => (
            <li
              key={row.id}
              className={`flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-xs ${
                row.you ? 'bg-[#FFE9A8] font-bold text-[#38281F]' : 'text-[#6D5344]'
              }`}
            >
              <span className="w-4 text-center font-bold">{i + 1}</span>
              <span className="flex-1 truncate">
                {NPC_STYLE[row.kind as NpcKind].emoji} {RACERS[row.id].name}
                {row.you ? ' (나)' : ''}
              </span>
              <span className="tabular-nums text-[10px]">
                {row.time !== null ? '완주' : `${Math.min(LAPS, row.laps).toFixed(1)}`}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* 힘 게이지 + 포기 */}
      <div className="absolute z-10 left-1/2 -translate-x-1/2 bottom-24 sm:bottom-6 flex items-center gap-3">
        <div className="pointer-events-none">
          <p className="text-[10px] font-bold text-white drop-shadow mb-0.5 text-center">⚡ 힘 (W)</p>
          <div className="w-32 h-3 rounded-full bg-white/70 border border-white overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFB347] to-[#E87A5D] transition-[width] duration-100"
              style={{ width: `${Math.round(snap.stamina * 100)}%` }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onGiveUp}
          className="px-4 py-2 rounded-2xl bg-white/90 border border-[#EBDCCF] text-sm font-bold text-[#C4552E] shadow-sm hover:bg-white"
        >
          🏳️ 포기
        </button>
      </div>

      {snap.hit && (
        <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
          <span className="animate-pop-in font-hand text-6xl font-bold text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)]">
            💥 앗!
          </span>
        </div>
      )}
    </>
  );
}

/** 모바일용 레이스 조작 버튼. 키보드가 없을 때 쓴다. */
export function RaceTouchControls() {
  const hold = (down: boolean) => {
    if (down) controls.keys.add('w');
    else controls.keys.delete('w');
  };
  const btn =
    'w-14 h-14 rounded-2xl bg-white/85 border border-[#EBDCCF] text-[#38281F] font-bold text-sm shadow-md active:scale-95 select-none touch-none';
  return (
    <div className="absolute z-10 inset-x-3 bottom-3 flex items-end justify-between sm:hidden">
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => (controls.lane = 1)} aria-label="왼쪽 차선">
          ◀
        </button>
        <button type="button" className={btn} onClick={() => (controls.lane = -1)} aria-label="오른쪽 차선">
          ▶
        </button>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className={btn}
          onPointerDown={() => hold(true)}
          onPointerUp={() => hold(false)}
          onPointerLeave={() => hold(false)}
          onPointerCancel={() => hold(false)}
          aria-label="달리기"
        >
          ⚡
        </button>
        <button type="button" className={btn} onClick={() => (controls.slide = true)} aria-label="슬라이딩">
          슬라이드
        </button>
        <button
          type="button"
          className={`${btn} bg-[#E87A5D] text-white`}
          onClick={() => (controls.jump = true)}
          aria-label="점프"
        >
          점프
        </button>
      </div>
    </div>
  );
}
