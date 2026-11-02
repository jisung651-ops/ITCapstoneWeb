'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { DONATION, DONATION_MAX, DONATION_MIN, DONATION_STEP, donationLink } from '@/lib/donation';
import { MAPS, MAP_ORDER, SHELL_RESPAWN_MS, type MapDef, type MapId } from './mapdefs';
import {
  CLEAN_BONUS,
  CRAB_RATE,
  EXCHANGE_DAILY_CAP,
  RACE_DAILY_CAP,
  RACE_REWARDS,
  SHELL_RATE,
  exchangeAll,
  useWallet,
  type ExchangeResult,
  type RaceSettlement,
} from './wallet';
import { LAPS, RACERS, type RaceResult } from './Maps';
import { NPC_STYLE } from './Animals';

const MAP_TIPS: Record<MapId, string> = {
  plaza:
    '여기는 랜선 펫파크 광장이에요! 🐾 사진 액자 앞에서 [E]를 누르면 친구를 만나 간식을 주고 쓰다듬을 수 있어요. 의자에 앉아 쉬고, 사과나무를 흔들어 사과를 먹으면 잠깐 빨라져요. 분수에는 동전도 던져 볼 수 있어요. 양쪽 끝의 빛나는 문으로 테마 맵에 놀러 가고, 왼쪽 위 🛍️ 상점에서 크레딧으로 복장과 이모티콘을 살 수 있어요.',
  race: `여기는 펫 레이싱 서킷! 🏁 출발 신호기 앞에서 [E]를 눌러 내가 조종할 친구를 고르면, 그 친구가 되어 직접 ${LAPS}바퀴를 달려요. 허들은 점프로, 높은 바는 슬라이딩으로 피하고, 힘들면 언제든 포기할 수 있어요.`,
  beach: `여기는 해변이에요! 🏖️ 조개를 줍고, 도망 다니는 게를 잡아 보세요. 주운 조개는 ${SHELL_RESPAWN_MS / 1000}초 뒤에 다른 곳에 다시 나타나요. 모은 건 거북이 상인에게 가져가 크레딧으로 바꿀 수 있어요. 공을 차서 골대에 넣고, 모래성도 쌓아 보세요.`,
};

const PANEL =
  'absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-96 z-20 animate-fade-up rounded-3xl bg-white/95 backdrop-blur border border-[#EBDCCF] shadow-warm p-4 max-h-[70svh] overflow-y-auto';

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" onClick={onClose} aria-label="닫기" className="p-1.5 rounded-xl hover:bg-[#F5ECE1] text-[#7D6B5E]">
      <X className="w-4 h-4" />
    </button>
  );
}

export function GuidePanel({
  map,
  onClose,
  onTravel,
}: {
  map: MapDef;
  onClose: () => void;
  onTravel: (to: MapId) => void;
}) {
  const wallet = useWallet();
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
        <CloseButton onClose={onClose} />
      </div>

      <p className="text-sm text-[#4E3F35] mt-3 leading-relaxed">{MAP_TIPS[map.id]}</p>
      {map.id === 'beach' && (
        <p className="text-xs font-bold text-[#C4552E] mt-1">
          🐚 조개 {wallet.shells}개 · 🦀 게 {wallet.crabs}마리 · 💰 {wallet.credits} 크레딧
        </p>
      )}

      <div className="mt-3 rounded-2xl bg-[#FAF5EE] border border-[#EFE5DA] p-3 text-xs text-[#6D5344] leading-relaxed">
        <p className="font-bold text-[#38281F] mb-1">🎮 조작법</p>
        <ul className="space-y-0.5">
          <li>이동: 방향키 / WASD (모바일은 왼쪽 조이스틱)</li>
          <li>점프: 스페이스 (모바일은 점프 버튼)</li>
          <li>만나기·앉기·흔들기: E 키 또는 대상 클릭/탭</li>
          <li>이모티콘: 왼쪽 위 버튼 · 지도: 오른쪽 아래 미니맵</li>
          {map.id === 'race' && <li>레이스 중: A/D 차선 · 스페이스 점프 · S 슬라이딩 · W 달리기</li>}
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

export function formatRaceTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return m > 0 ? `${m}분 ${s.toFixed(1)}초` : `${s.toFixed(1)}초`;
}

export function RacePanel({
  phase,
  controlId,
  result,
  settlement,
  onPick,
  onStart,
  onClose,
}: {
  phase: 'idle' | 'running' | 'done';
  controlId: number;
  result: RaceResult | null;
  settlement: RaceSettlement | null;
  onPick: (id: number) => void;
  onStart: () => void;
  onClose: () => void;
}) {
  const winner = result && !result.gaveUp ? RACERS[result.order[0]] : null;
  const myRank = result ? result.order.indexOf(result.mine) + 1 : 0;
  return (
    <div className={PANEL}>
      <div className="flex items-start gap-3">
        <span className="text-4xl">🏁</span>
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight">펫 레이싱</p>
          <p className="text-xs text-[#7D6B5E]">
            내가 조종할 친구를 골라요 · {LAPS}바퀴
          </p>
        </div>
        <CloseButton onClose={onClose} />
      </div>

      {phase === 'done' && result && (
        <div className="mt-3 rounded-2xl bg-[#FFF8E6] border border-[#F6E0A8] p-3">
          <p className="font-bold text-[#38281F] text-sm mb-2">
            {result.gaveUp
              ? '🏳️ 레이스를 포기했어요. 다음엔 끝까지 달려 봐요!'
              : myRank === 1
                ? `🏆 우승! ${RACERS[result.mine].name}(으)로 1등을 했어요 🎉`
                : `🏁 완주! ${myRank}등으로 들어왔어요`}
          </p>
          <ol className="text-xs text-[#6D5344] space-y-1">
            {result.order.map((id, rank) => {
              const mine = id === result.mine;
              const t = result.times[id];
              return (
                <li
                  key={id}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1 ${mine ? 'bg-[#FFE9A8] font-bold text-[#38281F]' : ''}`}
                >
                  <span className="w-8">{rank + 1}등</span>
                  <span className="flex-1">
                    {NPC_STYLE[RACERS[id].kind].emoji} {RACERS[id].name}
                    {mine ? ' (나)' : ''}
                  </span>
                  <span className="tabular-nums">
                    {mine && result.gaveUp
                      ? '기권'
                      : t !== null
                        ? formatRaceTime(t)
                        : `${Math.min(LAPS, Math.floor(result.laps[id]) + 1)}/${LAPS}바퀴째`}
                  </span>
                </li>
              );
            })}
          </ol>
          {winner && myRank !== 1 && <p className="text-[11px] text-[#A69385] mt-2">우승: {winner.name}</p>}

          {/* 정산 */}
          <div className="mt-2 rounded-xl bg-white/80 border border-[#F0DBA0] p-2 text-xs text-[#6D5344]">
            <p className="font-bold text-[#38281F] mb-1">💰 정산</p>
            {settlement && !result.gaveUp ? (
              <>
                <p className="flex justify-between">
                  <span>{myRank}등 보상</span>
                  <span className="tabular-nums">+{settlement.base}</span>
                </p>
                <p className="flex justify-between">
                  <span>무사고 보너스{settlement.clean === 0 ? ` (부딪힘 ${result.hits}회)` : ''}</span>
                  <span className="tabular-nums">+{settlement.clean}</span>
                </p>
                <p className="flex justify-between font-bold text-[#38281F] border-t border-[#F0DBA0] mt-1 pt-1">
                  <span>받은 크레딧</span>
                  <span className="tabular-nums">+{settlement.granted}</span>
                </p>
                {settlement.capped && (
                  <p className="text-[11px] text-[#C4552E] mt-1">
                    오늘 레이스 보상 한도({RACE_DAILY_CAP})에 닿아서 일부만 받았어요.
                  </p>
                )}
              </>
            ) : (
              <p>포기하면 보상이 없어요. 끝까지 완주하면 크레딧을 받아요!</p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 mt-3">
        {RACERS.map((r, i) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onPick(r.id)}
            aria-pressed={controlId === r.id}
            disabled={phase === 'running'}
            className={`hover-lift py-2 rounded-2xl border-2 text-xs font-bold text-[#38281F] disabled:opacity-50 ${
              controlId === r.id ? 'bg-[#FFE9A8] border-[#E8B93A]' : 'bg-[#FFF3EA] border-[#F2D6C4]'
            }`}
          >
            <span className="block text-2xl">{NPC_STYLE[r.kind].emoji}</span>
            {i + 1}번
            <span className="block font-normal">{r.name}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-2xl bg-[#FAF5EE] border border-[#EFE5DA] p-3 text-xs text-[#6D5344] leading-relaxed">
        <p className="font-bold text-[#38281F] mb-1">🏃 레이스 조작</p>
        <ul className="space-y-0.5">
          <li>A / D (← →): 차선 바꾸기</li>
          <li>스페이스: 점프 — 낮은 허들 넘기</li>
          <li>S (↓): 슬라이딩 — 높이 걸린 바 아래로 지나가기</li>
          <li>W (↑) 꾹: 전력 질주 (힘이 떨어지면 잠깐 쉬어야 해요)</li>
          <li>부딪히면 잠깐 느려져요. 중간에 [포기]도 할 수 있어요.</li>
        </ul>
        <p className="mt-2 text-[11px] text-[#A69385]">
          완주 보상: 1등 {RACE_REWARDS[0]} · 2등 {RACE_REWARDS[1]} · 3등 {RACE_REWARDS[2]} · 4등 {RACE_REWARDS[3]} 크레딧,
          무사고면 +{CLEAN_BONUS}. 하루 한도 {RACE_DAILY_CAP}. 포기하면 보상이 없어요.
        </p>
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={phase === 'running'}
        className="hover-lift w-full mt-3 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold disabled:opacity-50"
      >
        {phase === 'running' ? '달리는 중...' : phase === 'done' ? '다시 달리기!' : '출발!'}
      </button>
    </div>
  );
}

const QUICK_AMOUNTS = [100, 300, 500, 1000];

export function CoinPanel({ onToss, onClose }: { onToss: (amount: number) => void; onClose: () => void }) {
  const [amount, setAmount] = useState(500);
  const [tossed, setTossed] = useState<number | null>(null);
  const link = tossed ? donationLink(tossed) : '';

  const change = (next: number) => {
    setAmount(Math.min(DONATION_MAX, Math.max(DONATION_MIN, Math.round(next / DONATION_STEP) * DONATION_STEP)));
    setTossed(null);
  };

  return (
    <div className={PANEL}>
      <div className="flex items-start gap-3">
        <span className="text-4xl">⛲</span>
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight">소원의 분수</p>
          <p className="text-xs text-[#7D6B5E]">동전을 던지고 소원을 빌어요</p>
        </div>
        <CloseButton onClose={onClose} />
      </div>

      <p className="text-xs font-bold text-[#6D5344] mt-3 mb-1.5">후원 금액 ({DONATION_STEP}원 단위)</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => change(amount - DONATION_STEP)}
          aria-label="100원 줄이기"
          className="w-10 h-10 rounded-2xl bg-[#FFF3EA] border border-[#F2D6C4] text-lg font-bold text-[#38281F]"
        >
          −
        </button>
        <p className="flex-1 text-center font-hand text-3xl font-bold text-[#38281F] tabular-nums">
          {amount.toLocaleString()}원
        </p>
        <button
          type="button"
          onClick={() => change(amount + DONATION_STEP)}
          aria-label="100원 늘리기"
          className="w-10 h-10 rounded-2xl bg-[#FFF3EA] border border-[#F2D6C4] text-lg font-bold text-[#38281F]"
        >
          +
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2 mt-2">
        {QUICK_AMOUNTS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => change(a)}
            aria-pressed={amount === a}
            className={`py-1.5 rounded-xl border text-xs font-bold ${
              amount === a ? 'bg-[#FFE9A8] border-[#E8B93A] text-[#38281F]' : 'bg-white border-[#EBDCCF] text-[#6D5344]'
            }`}
          >
            {a.toLocaleString()}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          setTossed(amount);
          onToss(amount);
        }}
        className="hover-lift w-full mt-3 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold"
      >
        🪙 동전 던지기
      </button>

      {tossed && (
        <div className="mt-3 rounded-2xl bg-[#FFF8E6] border border-[#F6E0A8] p-3 text-center animate-pop-in">
          <p className="text-sm font-bold text-[#38281F]">✨ 소원을 빌었어요! {tossed.toLocaleString()}원 후원</p>
          {DONATION.qrImageUrl ? (
            <>
              <img
                src={DONATION.qrImageUrl}
                alt={`${tossed.toLocaleString()}원 후원 QR 코드`}
                className="w-40 h-40 mx-auto mt-2 rounded-xl bg-white p-2"
              />
              <p className="text-[11px] text-[#7D6B5E] mt-1">QR을 찍어 {tossed.toLocaleString()}원을 보내 주세요</p>
            </>
          ) : (
            <div className="w-40 h-40 mx-auto mt-2 rounded-xl bg-white border-2 border-dashed border-[#E8C7AE] flex items-center justify-center text-xs text-[#A69385] leading-relaxed">
              후원 QR
              <br />
              준비 중이에요
            </div>
          )}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#38281F] text-white text-xs font-bold"
            >
              송금하러 가기 →
            </a>
          )}
        </div>
      )}
      <p className="text-[11px] text-[#A69385] mt-3 leading-relaxed">{DONATION.note}</p>
    </div>
  );
}

export function ExchangePanel({
  onClose,
  onExchanged,
}: {
  onClose: () => void;
  onExchanged: (r: ExchangeResult) => void;
}) {
  const wallet = useWallet();
  const [last, setLast] = useState<ExchangeResult | null>(null);
  const left = Math.max(0, EXCHANGE_DAILY_CAP - wallet.exchangeToday);
  const potential = wallet.shells * SHELL_RATE + wallet.crabs * CRAB_RATE;
  const empty = wallet.shells === 0 && wallet.crabs === 0;

  return (
    <div className={PANEL}>
      <div className="flex items-start gap-3">
        <span className="text-4xl">🐢</span>
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight">크레딧 교환소</p>
          <p className="text-xs text-[#7D6B5E]">모은 걸 크레딧으로 바꿔 드려요</p>
        </div>
        <CloseButton onClose={onClose} />
      </div>

      <p className="text-sm text-[#4E3F35] mt-3">
        {empty ? '“아직 가져온 게 없구나. 조개나 게를 모아서 오렴.”' : '“오, 많이도 모았네! 바꿔 줄까?”'}
      </p>

      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
        <div className="rounded-2xl bg-[#FFE3EB] border border-[#FFC2D3] p-2">
          <p className="text-2xl">🐚</p>
          <p className="font-bold text-[#38281F] tabular-nums">{wallet.shells}</p>
          <p className="text-[10px] text-[#8C6A7A]">1개 = {SHELL_RATE}</p>
        </div>
        <div className="rounded-2xl bg-[#FFE9E3] border border-[#F8C7BC] p-2">
          <p className="text-2xl">🦀</p>
          <p className="font-bold text-[#38281F] tabular-nums">{wallet.crabs}</p>
          <p className="text-[10px] text-[#8C6A5A]">1마리 = {CRAB_RATE}</p>
        </div>
        <div className="rounded-2xl bg-[#FFF3D6] border border-[#F0DBA0] p-2">
          <p className="text-2xl">💰</p>
          <p className="font-bold text-[#38281F] tabular-nums">{wallet.credits}</p>
          <p className="text-[10px] text-[#8C7A4F]">내 크레딧</p>
        </div>
      </div>

      <button
        type="button"
        disabled={empty || left < Math.min(SHELL_RATE, CRAB_RATE)}
        onClick={() => {
          const r = exchangeAll();
          setLast(r);
          onExchanged(r);
        }}
        className="hover-lift w-full mt-3 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold disabled:opacity-50 disabled:hover:transform-none"
      >
        {empty ? '바꿀 게 없어요' : `모두 교환하기 (최대 +${Math.min(potential, left)})`}
      </button>

      {last && (
        <p className="mt-2 text-sm font-bold text-[#38281F] text-center animate-pop-in">
          {last.granted > 0
            ? `💰 +${last.granted} 크레딧! (🐚 ${last.shells} · 🦀 ${last.crabs})`
            : '오늘은 더 바꿀 수 없어요.'}
          {last.limited && last.granted > 0 && (
            <span className="block text-[11px] font-normal text-[#C4552E]">오늘 교환 한도에 닿아 일부는 남겨 뒀어요.</span>
          )}
        </p>
      )}

      <p className="text-[11px] text-[#A69385] mt-3 leading-relaxed">
        하루에 교환으로 받을 수 있는 크레딧은 {EXCHANGE_DAILY_CAP}까지예요 (오늘 남은 한도 {left}). 조개는{' '}
        {SHELL_RESPAWN_MS / 1000}초마다 다시 나타나요. 크레딧으로 복장과 이모티콘을 얻는 상점은 준비 중이고, 지금은 이
        기기에만 저장돼요.
      </p>
    </div>
  );
}
