'use client';

import { X } from 'lucide-react';
import { MAPS, MAP_ORDER, SHELL_TOTAL, type MapDef, type MapId } from './mapdefs';
import { RACERS } from './Maps';
import { NPC_STYLE } from './Animals';

const MAP_TIPS: Record<MapId, string> = {
  plaza:
    '여기는 랜선 펫파크 광장이에요! 🐾 사진 액자 앞에서 [E]를 누르면 친구를 만나 간식을 주고 쓰다듬을 수 있어요. 광장 양쪽 끝의 빛나는 문으로 테마 맵에 놀러 갈 수 있어요.',
  race:
    '여기는 펫 레이싱 서킷! 🏁 저쪽 출발 신호기 앞에서 [E]를 눌러 응원할 친구를 고르고 레이스를 시작해 보세요. 내가 응원한 친구가 우승하면 대성공이에요!',
  beach: `여기는 해변이에요! 🏖️ 모래사장 곳곳에 숨은 조개 ${SHELL_TOTAL}개를 모두 주워 보세요. 가까이 걸어가기만 하면 주울 수 있어요.`,
};

const PANEL =
  'absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-96 z-20 animate-fade-up rounded-3xl bg-white/95 backdrop-blur border border-[#EBDCCF] shadow-warm p-4 max-h-[70svh] overflow-y-auto';

export function GuidePanel({
  map,
  shells,
  onClose,
  onTravel,
}: {
  map: MapDef;
  shells: number;
  onClose: () => void;
  onTravel: (to: MapId) => void;
}) {
  return (
    <div className={PANEL}>
      <div className="flex items-start gap-3">
        <span className="text-4xl">🦊</span>
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight">길잡이 토리</p>
          <p className="text-xs text-[#7D6B5E]">
            {map.emoji} {map.name}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="닫기" className="p-1.5 rounded-xl hover:bg-[#F5ECE1] text-[#7D6B5E]">
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm text-[#4E3F35] mt-3 leading-relaxed">{MAP_TIPS[map.id]}</p>
      {map.id === 'beach' && (
        <p className="text-xs font-bold text-[#C4552E] mt-1">
          🐚 지금까지 {shells}/{SHELL_TOTAL}개 주웠어요
        </p>
      )}

      <div className="mt-3 rounded-2xl bg-[#FAF5EE] border border-[#EFE5DA] p-3 text-xs text-[#6D5344] leading-relaxed">
        <p className="font-bold text-[#38281F] mb-1">🎮 조작법</p>
        <ul className="space-y-0.5">
          <li>이동: 방향키 / WASD (모바일은 왼쪽 조이스틱)</li>
          <li>점프: 스페이스 (모바일은 점프 버튼)</li>
          <li>만나기·말 걸기: E 키 또는 대상 클릭/탭</li>
          <li>이모티콘: 왼쪽 위 버튼 · 지도: 오른쪽 아래 미니맵</li>
          <li>돌아다니는 동물들을 눌러 보면 반응해요!</li>
        </ul>
      </div>

      <p className="text-xs font-bold text-[#6D5344] mt-3 mb-1.5">🗺️ 다른 맵으로 이동</p>
      <div className="grid grid-cols-3 gap-2">
        {MAP_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            disabled={id === map.id}
            onClick={() => onTravel(id)}
            className="hover-lift py-2 rounded-2xl bg-[#FFF3EA] border border-[#F2D6C4] text-xs font-bold text-[#38281F] disabled:opacity-40 disabled:hover:transform-none"
          >
            <span className="block text-xl">{MAPS[id].emoji}</span>
            {MAPS[id].name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function RacePanel({
  phase,
  cheerId,
  order,
  onCheer,
  onStart,
  onClose,
}: {
  phase: 'idle' | 'running' | 'done';
  cheerId: number | null;
  order: number[] | null;
  onCheer: (id: number) => void;
  onStart: () => void;
  onClose: () => void;
}) {
  const winner = order ? RACERS[order[0]] : null;
  return (
    <div className={PANEL}>
      <div className="flex items-start gap-3">
        <span className="text-4xl">🏁</span>
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight">펫 레이싱</p>
          <p className="text-xs text-[#7D6B5E]">응원할 친구를 고르고 출발!</p>
        </div>
        <button type="button" onClick={onClose} aria-label="닫기" className="p-1.5 rounded-xl hover:bg-[#F5ECE1] text-[#7D6B5E]">
          <X className="w-4 h-4" />
        </button>
      </div>

      {phase === 'done' && order && winner && (
        <div className="mt-3 rounded-2xl bg-[#FFF8E6] border border-[#F6E0A8] p-3">
          <p className="font-bold text-[#38281F] text-sm mb-1">
            🏆 {winner.name} 우승! {cheerId === winner.id ? '— 응원이 통했어요 🎉' : cheerId !== null ? '— 아쉽지만 다음엔 꼭!' : ''}
          </p>
          <ol className="text-xs text-[#6D5344] space-y-0.5">
            {order.map((id, rank) => (
              <li key={id}>
                {rank + 1}등 {NPC_STYLE[RACERS[id].kind].emoji} {RACERS[id].name}
                {cheerId === id ? ' 💛' : ''}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 mt-3">
        {RACERS.map((r, i) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onCheer(r.id)}
            aria-pressed={cheerId === r.id}
            disabled={phase === 'running'}
            className={`hover-lift py-2 rounded-2xl border-2 text-xs font-bold text-[#38281F] disabled:opacity-50 ${
              cheerId === r.id ? 'bg-[#FFE9A8] border-[#E8B93A]' : 'bg-[#FFF3EA] border-[#F2D6C4]'
            }`}
          >
            <span className="block text-2xl">{NPC_STYLE[r.kind].emoji}</span>
            {i + 1}번
            <span className="block font-normal">{r.name}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={phase === 'running'}
        className="hover-lift w-full mt-3 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold disabled:opacity-50"
      >
        {phase === 'running' ? '달리는 중...' : phase === 'done' ? '다시 달리기!' : '출발!'}
      </button>
      <p className="text-[11px] text-[#A69385] mt-2 text-center">응원하는 친구를 고르지 않아도 구경만 할 수 있어요.</p>
    </div>
  );
}
