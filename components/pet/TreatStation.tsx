'use client';

import { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, Heart, Trophy, ShoppingBag, Gift } from 'lucide-react';
import type { Pet } from '@/lib/types';
import { SPECIAL_TREAT, TREAT_MENU, type TreatItem } from '@/lib/treats';
import { shopHref } from '@/lib/affiliate';
import { soundEffects } from '@/lib/audio';
import { RewardedAdModal } from '@/components/RewardedAdModal';

interface TreatStationProps {
  pet: Pet;
  totalTreats: number;
  todayTreats: number;
  disclosure: string;
  onGiveTreat: (treat: TreatItem, special: boolean) => void;
}

interface FlyingParticle {
  id: number;
  emoji: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

function playTreatSound(treat: TreatItem) {
  if (treat.soundType === 'pop') soundEffects.playPop();
  else if (treat.soundType === 'chime') soundEffects.playChime();
  else if (treat.soundType === 'sparkle') soundEffects.playSparkle();
  else soundEffects.playPurr();
}

export function TreatStation({ pet, totalTreats, todayTreats, disclosure, onGiveTreat }: TreatStationProps) {
  const treatList = TREAT_MENU[pet.species];
  const [selectedTreat, setSelectedTreat] = useState<TreatItem>(treatList[0]);
  const [message, setMessage] = useState(
    pet.species === 'dog'
      ? '“랜선 집사님! 저 간식 먹을 준비 다 됐어요 헤헤 멍!”'
      : '“흠... 꽤 좋은 간식을 챙겨왔는지 지켜보겠다냥.”',
  );
  const [isEating, setIsEating] = useState(false);
  const [particles, setParticles] = useState<FlyingParticle[]>([]);
  const [adOpen, setAdOpen] = useState(false);
  const dishRef = useRef<HTMLDivElement>(null);

  const happiness = Math.min(100, 40 + todayTreats * 2);

  const feed = useCallback(
    (treat: TreatItem, special: boolean, from?: DOMRect) => {
      playTreatSound(treat);
      confetti({
        particleCount: special ? 120 : 35,
        spread: special ? 100 : 60,
        origin: { y: 0.7 },
        colors: ['#E87A5D', '#FFD166', '#06D6A0', '#F78C6B', '#FF9F1C'],
      });
      setIsEating(true);

      const dish = dishRef.current?.getBoundingClientRect();
      if (dish && from) {
        const particle: FlyingParticle = {
          id: Date.now() + Math.random(),
          emoji: treat.emoji,
          startX: from.left + from.width / 2,
          startY: from.top + from.height / 2,
          endX: dish.left + dish.width / 2,
          endY: dish.top + dish.height / 2,
        };
        setParticles((prev) => [...prev, particle]);
        setTimeout(() => setParticles((prev) => prev.filter((p) => p.id !== particle.id)), 900);
      }

      const pool = treat.thankYouMessages;
      setMessage(pool[Math.floor(Math.random() * pool.length)]);
      onGiveTreat(treat, special);
      setTimeout(() => setIsEating(false), 1200);
    },
    [onGiveTreat],
  );

  const handleReward = useCallback(() => {
    feed(SPECIAL_TREAT[pet.species], true);
  }, [feed, pet.species]);

  return (
    <section id="treat-station-section" className="py-2 scroll-mt-20">
      <div className="bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] rounded-3xl border-2 border-[#EADACD] p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-3 right-6 text-6xl opacity-5 pointer-events-none select-none">🍖</div>
        <div className="absolute bottom-4 left-6 text-6xl opacity-5 pointer-events-none select-none">🐾</div>

        <div className="text-center max-w-xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCECE4] text-[#C4552E] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>실시간 간식 카운터</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] tracking-tight mb-2">
            {pet.name}에게 간식 선물하기
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#C4552E]">
            오늘 간식 {todayTreats.toLocaleString()}개 받음 · 누적 {totalTreats.toLocaleString()}개
          </p>
          <p className="text-xs text-[#7D6B5E] mt-1">로그인 없이도 누구나 간식을 줄 수 있어요!</p>
        </div>

        <div className="max-w-2xl mx-auto mb-8 bg-white rounded-3xl p-5 sm:p-6 border border-[#EBDCCF] shadow-xs">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative flex flex-col items-center flex-shrink-0" ref={dishRef}>
              <motion.div
                animate={isEating ? { scale: [1, 1.15, 0.95, 1.08, 1], rotate: [0, -4, 4, -2, 0] } : { scale: 1, rotate: 0 }}
                transition={{ duration: 0.7 }}
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-4 border-[#F7EFE6] shadow-sm bg-[#FAF4ED]"
              >
                {pet.avatar_url ? (
                  <img src={pet.avatar_url} alt={pet.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="w-full h-full flex items-center justify-center text-5xl">
                    {pet.species === 'dog' ? '🐶' : '🐱'}
                  </span>
                )}
                <AnimatePresence>
                  {isEating && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1.2 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-[#E87A5D]/20 flex items-center justify-center text-3xl"
                    >
                      😋
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              <div className="mt-2 flex items-center justify-center px-4 py-1.5 rounded-full bg-[#FAF0E6] border border-[#E8D6C6] text-xs font-bold text-[#8C532E] shadow-xs">
                <span>밥그릇 </span>
                <span className="ml-1 text-base animate-bounce">{selectedTreat.emoji}</span>
              </div>
            </div>

            <div className="flex-1 w-full text-center sm:text-left">
              <div className="relative p-4 sm:p-5 rounded-2xl bg-[#FFF9F3] border-2 border-[#F6DBC6] text-[#42332B] shadow-xs mb-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-extrabold text-[#C4552E] flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    {pet.name}의 감동 메시지
                  </span>
                  {isEating && (
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 rounded-full animate-pulse">
                      옴뇸뇸 먹는 중!
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base font-bold text-[#3B291E] leading-relaxed min-h-[44px] flex items-center">
                  {message}
                </p>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                  <span className="text-[#7D6B5E] flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    오늘의 행복 게이지
                  </span>
                  <span className="text-[#C4552E] font-black">{happiness}%</span>
                </div>
                <div className="w-full h-3.5 bg-[#F2E5D8] rounded-full overflow-hidden p-0.5 shadow-inner">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFA270] via-[#E87A5D] to-[#E55934]"
                    initial={false}
                    animate={{ width: `${happiness}%` }}
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs font-bold text-[#8C532E] text-center mb-3">주고 싶은 간식을 골라주세요</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-w-2xl mx-auto">
            {treatList.map((treat) => {
              const isSelected = selectedTreat.id === treat.id;
              return (
                <button
                  key={treat.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    soundEffects.playPop();
                    setSelectedTreat(treat);
                  }}
                  className={`p-3.5 rounded-2xl text-center border-2 transition-all flex flex-col items-center justify-between ${
                    isSelected
                      ? 'bg-[#FFF7EF] border-[#E87A5D] shadow-sm ring-2 ring-[#E87A5D]/20'
                      : 'bg-white border-[#EBDCCF] hover:border-[#DFC8B7] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl mb-1.5">{treat.emoji}</span>
                  <span className="text-xs sm:text-sm font-bold text-[#38281F] line-clamp-1 mb-1">{treat.name}</span>
                  <span className="text-[10px] text-[#8C7B6F] line-clamp-1">{treat.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-center space-y-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => feed(selectedTreat, false, e.currentTarget.getBoundingClientRect())}
            className="px-8 sm:px-10 py-4 rounded-2xl bg-gradient-to-r from-[#E87A5D] to-[#D66446] text-white font-black text-base sm:text-lg shadow-md shadow-[#E87A5D]/30 inline-flex items-center gap-3 group"
          >
            <span className="text-2xl group-hover:rotate-12 transition-transform">{selectedTreat.emoji}</span>
            <span>{selectedTreat.name} 주기!</span>
            <Sparkles className="w-5 h-5 text-amber-200" />
          </motion.button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEffects.playPop();
                setAdOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#38281F] hover:bg-[#251A14] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Gift className="w-3.5 h-3.5 text-amber-200" />
              광고 보고 특별 케이크 주기 (간식 ×3)
            </button>
            <a
              href={shopHref(selectedTreat.shopQuery, { petId: pet.id, source: 'treat' })}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="px-4 py-2 rounded-xl bg-white border border-[#E8D6C6] hover:border-[#D5BCAB] text-[#8C532E] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {selectedTreat.name} 실제로 사주기
            </a>
          </div>
          <p className="text-[10px] text-[#A69385]">{disclosure}</p>
        </div>

        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ left: p.startX, top: p.startY, opacity: 1, scale: 1 }}
            animate={{ left: p.endX, top: p.endY, opacity: 0, scale: 1.5, rotate: 360 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none text-3xl z-50 fixed"
          >
            {p.emoji}
          </motion.div>
        ))}
      </div>

      {adOpen && <RewardedAdModal kind="special_treat" onClose={() => setAdOpen(false)} onRewarded={handleReward} />}
    </section>
  );
}
