'use client';

import { useState, useRef, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, Heart, Trophy } from 'lucide-react';
import { PetProfileData, TreatItem } from '../types';
import { TREAT_MENU } from '../data/mockPets';
import { soundEffects } from '../utils/audio';

interface TreatStationProps {
  pet: PetProfileData;
  totalTreats: number;
  onGiveTreat: (treat: TreatItem) => void;
}

interface FlyingParticle {
  id: number;
  emoji: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export function TreatStation({ pet, totalTreats, onGiveTreat }: TreatStationProps) {
  const treatList = TREAT_MENU[pet.species] || TREAT_MENU.dog;
  const [selectedTreat, setSelectedTreat] = useState<TreatItem>(treatList[0]);
  const [activeMessage, setActiveMessage] = useState<string>(
    pet.species === 'dog'
      ? '“랜선 집사님! 저 간식 먹을 준비 다 됐어요 헤헤 멍!”'
      : '“흠... 꽤 좋은 간식을 챙겨왔는지 지켜보겠다냥.”'
  );
  const [isEating, setIsEating] = useState<boolean>(false);
  const [flyingParticles, setFlyingParticles] = useState<FlyingParticle[]>([]);
  const [feedCountForPet, setFeedCountForPet] = useState<number>(0);

  const petDishRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Calculate happiness percentage (loops or stays 100% full with level badges)
  const happinessLevel = Math.min(100, Math.max(30, pet.happiness + (feedCountForPet * 6) % 70));

  const handleFeedClick = (e: MouseEvent<HTMLButtonElement>) => {
    // 1. Sound effect
    if (selectedTreat.soundType === 'pop') soundEffects.playPop();
    else if (selectedTreat.soundType === 'chime') soundEffects.playChime();
    else if (selectedTreat.soundType === 'sparkle') soundEffects.playSparkle();
    else soundEffects.playPurr();

    // 2. Confetti effect
    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#E87A5D', '#FFD166', '#06D6A0', '#F78C6B', '#FF9F1C'],
    });

    // 3. Trigger eating state & flying particle
    setIsEating(true);
    setFeedCountForPet((prev) => prev + 1);

    // Particle coordinates
    const btnRect = e.currentTarget.getBoundingClientRect();
    const dishRect = petDishRef.current?.getBoundingClientRect();

    if (dishRect) {
      const particle: FlyingParticle = {
        id: Date.now() + Math.random(),
        emoji: selectedTreat.emoji,
        startX: btnRect.left + btnRect.width / 2,
        startY: btnRect.top + btnRect.height / 2,
        endX: dishRect.left + dishRect.width / 2,
        endY: dishRect.top + dishRect.height / 2,
      };

      setFlyingParticles((prev) => [...prev, particle]);
      setTimeout(() => {
        setFlyingParticles((prev) => prev.filter((p) => p.id !== particle.id));
      }, 900);
    }

    // 4. Random personalized thank you message
    const msgPool = selectedTreat.thankYouMessages;
    const randomMsg = msgPool[Math.floor(Math.random() * msgPool.length)];
    setActiveMessage(randomMsg);

    // 5. Parent callback
    onGiveTreat(selectedTreat);

    // Reset eating wobble after 1s
    setTimeout(() => {
      setIsEating(false);
    }, 1200);
  };

  return (
    <section id="treat-station-section" className="py-2">
      {/* Container with warm cardboard/cozy bakery aesthetic */}
      <div className="bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] rounded-3xl border-2 border-[#EADACD] p-6 sm:p-8 shadow-sm relative overflow-hidden">
        {/* Cute background paw prints */}
        <div className="absolute top-3 right-6 text-6xl opacity-5 pointer-events-none select-none">
          🍖
        </div>
        <div className="absolute bottom-4 left-6 text-6xl opacity-5 pointer-events-none select-none">
          🐾
        </div>

        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCECE4] text-[#C4552E] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>실시간 인터랙션 코너</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] tracking-tight mb-2">
            {pet.name.split(' ')[0]}에게 맛있는 간식 선물하기
          </h3>
          <p className="text-xs sm:text-sm text-[#7D6B5E]">
            마음에 드는 간식을 고르고 버튼을 눌러보세요! 귀여운 먹방 반응과 감사 인사를 들려줍니다.
          </p>
        </div>

        {/* Feeding Stage (Pet avatar + Dish + Speech Bubble) */}
        <div className="max-w-2xl mx-auto mb-8 bg-white rounded-3xl p-5 sm:p-6 border border-[#EBDCCF] shadow-xs">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Pet Interactive Visual & Dish */}
            <div className="relative flex flex-col items-center flex-shrink-0" ref={petDishRef}>
              {/* Pet Avatar with Eating Motion */}
              <motion.div
                animate={
                  isEating
                    ? {
                        scale: [1, 1.15, 0.95, 1.08, 1],
                        rotate: [0, -4, 4, -2, 0],
                      }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ duration: 0.7 }}
                className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-4 border-[#F7EFE6] shadow-sm bg-[#FAF4ED]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 입력한 임의의 외부 URL도 표시해야 해서 next/image 대신 img 사용 */}
                <img
                  src={pet.avatarUrl}
                  alt={pet.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />

                {/* Eating Overlay Animation */}
                <AnimatePresence>
                  {isEating && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1.2 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-[#E87A5D]/20 backdrop-blur-2xs flex items-center justify-center text-3xl"
                    >
                      😋
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Pet Snack Dish Bowl */}
              <div className="mt-2 flex items-center justify-center px-4 py-1.5 rounded-full bg-[#FAF0E6] border border-[#E8D6C6] text-xs font-bold text-[#8C532E] shadow-xs">
                <span>밥그릇 </span>
                <span className="ml-1 text-base animate-bounce">{selectedTreat.emoji}</span>
              </div>
            </div>

            {/* Speech Bubble & Happiness Meter */}
            <div className="flex-1 w-full text-center sm:text-left">
              {/* Speech Bubble */}
              <div className="relative p-4 sm:p-5 rounded-2xl bg-[#FFF9F3] border-2 border-[#F6DBC6] text-[#42332B] shadow-xs mb-4">
                {/* Speech Bubble triangle pointer for desktop */}
                <div className="hidden sm:block absolute top-1/2 -left-3 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-r-10 border-r-[#F6DBC6] border-b-8 border-b-transparent" />
                <div className="hidden sm:block absolute top-1/2 -left-[9px] -translate-y-1/2 w-0 h-0 border-t-[7px] border-t-transparent border-r-9 border-r-[#FFF9F3] border-b-[7px] border-b-transparent" />

                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-extrabold text-[#C4552E] flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    {pet.name.split(' ')[0]}의 감동 메시지
                  </span>
                  {isEating && (
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.2 rounded-full animate-pulse">
                      옴뇸뇸 먹는 중!
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base font-bold text-[#3B291E] leading-relaxed transition-all min-h-[44px] flex items-center">
                  {activeMessage}
                </p>
              </div>

              {/* Happiness Meter */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                  <span className="text-[#7D6B5E] flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    오늘의 행복 게이지
                  </span>
                  <span className="text-[#C4552E] font-black">{happinessLevel}%</span>
                </div>
                <div className="w-full h-3.5 bg-[#F2E5D8] rounded-full overflow-hidden p-0.5 shadow-inner">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFA270] via-[#E87A5D] to-[#E55934]"
                    initial={{ width: '50%' }}
                    animate={{ width: `${happinessLevel}%` }}
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#A69385] mt-1 font-medium">
                  <span>심심함 😴</span>
                  <span>기분 좋음 꼬리 살랑 🐾</span>
                  <span className="font-bold text-[#C4552E]">세상에서 제일 행복 ✨</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Treat Selector Cards */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-[#8C532E] uppercase tracking-wider text-center mb-3">
            주고 싶은 간식을 골라주세요
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-w-2xl mx-auto">
            {treatList.map((treat) => {
              const isSelected = selectedTreat.id === treat.id;
              return (
                <button
                  key={treat.id}
                  id={`treat-option-${treat.id}`}
                  onClick={() => {
                    soundEffects.playPop();
                    setSelectedTreat(treat);
                  }}
                  className={`p-3.5 rounded-2xl text-center border-2 transition-all flex flex-col items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFF7EF] border-[#E87A5D] shadow-sm scale-102 ring-2 ring-[#E87A5D]/20'
                      : 'bg-white border-[#EBDCCF] hover:border-[#DFC8B7] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl mb-1.5 transform transition-transform group-hover:scale-110">
                    {treat.emoji}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#38281F] line-clamp-1 mb-1">
                    {treat.name}
                  </span>
                  <span className="text-[10px] text-[#8C7B6F] line-clamp-1">
                    {treat.description}
                  </span>
                  <span className="mt-2 text-[10px] font-bold text-[#C4552E] bg-[#FDECE4] px-2 py-0.5 rounded-full">
                    +{treat.happinessBonus} 행복
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Interactive "간식 주기" Button */}
        <div className="text-center">
          <motion.button
            ref={buttonRef}
            id="primary-feed-treat-btn"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleFeedClick}
            className="px-8 sm:px-10 py-4 rounded-2xl bg-gradient-to-r from-[#E87A5D] to-[#D66446] hover:from-[#DF6E51] hover:to-[#C65638] text-white font-black text-base sm:text-lg shadow-md shadow-[#E87A5D]/30 transition-all inline-flex items-center gap-3 cursor-pointer group"
          >
            <span className="text-2xl group-hover:rotate-12 transition-transform">
              {selectedTreat.emoji}
            </span>
            <span>{selectedTreat.name} 주기!</span>
            <Sparkles className="w-5 h-5 text-amber-200" />
          </motion.button>

          <p className="text-xs text-[#8C7B6F] mt-2.5">
            지금까지 전국의 랜선 집사님들이 총{' '}
            <strong className="text-[#C4552E]">{totalTreats.toLocaleString()}번</strong>의 간식을
            선물했어요!
          </p>
        </div>

        {/* Flying Particles animation overlay */}
        {flyingParticles.map((fp) => (
          <motion.div
            key={fp.id}
            initial={{
              position: 'fixed',
              left: fp.startX,
              top: fp.startY,
              opacity: 1,
              scale: 1,
            }}
            animate={{
              left: fp.endX,
              top: fp.endY,
              opacity: 0,
              scale: 1.5,
              rotate: 360,
            }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none text-3xl z-50 fixed"
          >
            {fp.emoji}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
