'use client';

import { useState, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  Smile,
  CheckCircle2,
  XCircle,
  HandHeart,
  Edit3,
  Award,
  Flame,
} from 'lucide-react';
import { PetProfileData } from '../types';
import { soundEffects } from '../utils/audio';

interface PetProfileProps {
  pet: PetProfileData;
  onOpenEditModal: () => void;
  onScrollToTreats: () => void;
  onPetClickReward: () => void;
}

export function PetProfile({
  pet,
  onOpenEditModal,
  onScrollToTreats,
  onPetClickReward,
}: PetProfileProps) {
  const [pettingClicks, setPettingClicks] = useState<number>(0);
  const [showHeartBursts, setShowHeartBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [petReactionMsg, setPetReactionMsg] = useState<string>('');

  const petResponses = pet.species === 'dog' ? [
    '헤헤~ 턱 밑 쓰다듬어주는 게 제일 좋아요! 멍멍 🐶',
    '기분 최고! 꼬리 살랑살랑 모드 가동 중 💖',
    '랜선 집사님의 손길은 솜사탕처럼 부드럽다 멍!',
    '배 까뒤집고 눕고 싶어요! 더 만져주세요 헤헤'
  ] : [
    '골골골골... 턱 밑을 긁어주는 손길이 제법 맘에 든다냥 🐱',
    '눈을 지그시 감고 골골송 2절 완창 중이다냥 ✨',
    '이마를 슬쩍 부벼본다냥. 집사 자격 합격!',
    '냥~ 나른하고 따뜻해서 졸음이 솔솔 온다냥 💤'
  ];

  const handlePetPhotoClick = (e: MouseEvent<HTMLDivElement>) => {
    soundEffects.playPurr();
    setPettingClicks((prev) => prev + 1);
    onPetClickReward();

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newBurst = { id: Date.now() + Math.random(), x, y };

    setShowHeartBursts((prev) => [...prev.slice(-6), newBurst]);
    const randomMsg = petResponses[Math.floor(Math.random() * petResponses.length)];
    setPetReactionMsg(randomMsg);

    setTimeout(() => {
      setShowHeartBursts((prev) => prev.filter((item) => item.id !== newBurst.id));
    }, 1200);
  };

  return (
    <section id="pet-profile-section" className="relative">
      {/* Profile Card Container */}
      <div className="bg-white rounded-3xl border border-[#EBDCCF] shadow-sm overflow-hidden transition-all">
        {/* Banner with cover photo */}
        <div className="relative h-44 sm:h-56 w-full overflow-hidden bg-[#F3E7DC]">
          {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 입력한 임의의 외부 URL도 표시해야 해서 next/image 대신 img 사용 */}
          <img
            src={pet.bannerUrl}
            alt={`${pet.name} 커버`}
            className="w-full h-full object-cover object-center filter brightness-[0.92]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

          {/* Species Badge & Edit Button on banner */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-bold text-[#38281F] shadow-xs flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#E87A5D]" />
              {pet.species === 'dog' ? '우리 집 댕댕이' : '우리 집 냥냥이'}
            </span>
            <button
              id="edit-pet-profile-card-btn"
              onClick={onOpenEditModal}
              className="px-3 py-1 bg-white/90 hover:bg-white backdrop-blur-md rounded-full text-xs font-bold text-[#644B39] shadow-xs flex items-center gap-1 transition-transform active:scale-95"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>편집</span>
            </button>
          </div>
        </div>

        {/* Profile Content */}
        <div className="px-5 sm:px-8 pb-8 pt-0">
          {/* Avatar & Header Info Row */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 mb-6 relative">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left w-full sm:w-auto">
              {/* Interactive Avatar with negative margin applied strictly to avatar container */}
              <div
                id="interactive-pet-avatar"
                onClick={handlePetPhotoClick}
                title="클릭해서 쓰담쓰담 해주세요!"
                className="relative cursor-pointer group select-none -mt-16 sm:-mt-20 shrink-0 z-10"
              >
                <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-4 border-white shadow-md bg-[#FAF4ED] transform transition-transform group-hover:scale-105 group-active:scale-95">
                  {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 입력한 임의의 외부 URL도 표시해야 해서 next/image 대신 img 사용 */}
                  <img
                    src={pet.avatarUrl}
                    alt={pet.name}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 bg-[#38281F]/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs transition-opacity flex items-center gap-1">
                      <HandHeart className="w-3 h-3 text-[#FFA07A]" /> 쓰담쓰담
                    </span>
                  </div>
                </div>

                {/* Petting Floating Hearts animation */}
                <AnimatePresence>
                  {showHeartBursts.map((burst) => (
                    <motion.div
                      key={burst.id}
                      initial={{ opacity: 1, scale: 0.6, y: 0 }}
                      animate={{ opacity: 0, scale: 1.8, y: -65 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                      className="absolute pointer-events-none text-2xl z-30"
                      style={{ left: burst.x, top: burst.y }}
                    >
                      💖
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Floating cute badge on avatar */}
                <span className="absolute -bottom-2 -right-2 bg-[#E87A5D] text-white p-1.5 rounded-xl shadow-xs text-sm">
                  {pet.species === 'dog' ? '🐶' : '🐱'}
                </span>
              </div>

              {/* Title & Tags - cleanly positioned below the banner on the white card */}
              <div className="pt-1 sm:pt-3">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] tracking-tight">
                    {pet.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4E9DF] text-[#8C532E]">
                    {pet.gender}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E8F3EB] text-[#2F6F47]">
                    {pet.mbti}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#7D6B5E] mb-2">
                  {pet.breed} · {pet.age} · {pet.weight}
                </p>

                {/* Tag Pills */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                  {pet.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-medium text-[#7D6B5E] bg-[#F7F2EB] px-2.5 py-0.5 rounded-lg border border-[#EBDCCF]/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick action buttons */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center sm:justify-end pt-1 sm:pt-3">
              <button
                id="feed-treats-hero-btn"
                onClick={() => {
                  soundEffects.playPop();
                  onScrollToTreats();
                }}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] active:scale-98 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flame className="w-4 h-4 text-amber-200" />
                <span>간식 주러 가기</span>
              </button>
            </div>
          </div>

          {/* Interactive Speech Bubble when petted */}
          <AnimatePresence>
            {petReactionMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-5 p-3.5 bg-[#FFF9F3] border border-[#FADCC7] rounded-2xl flex items-center gap-3 shadow-xs"
              >
                <span className="text-2xl">✨</span>
                <p className="text-xs sm:text-sm font-bold text-[#8C461E]">
                  {petReactionMsg}
                </p>
                {pettingClicks > 0 && (
                  <span className="ml-auto text-[11px] font-semibold text-[#B87042] bg-[#FDEBDD] px-2 py-0.5 rounded-full whitespace-nowrap">
                    쓰담쓰담 {pettingClicks}회 누적!
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quote Banner */}
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#FAF4ED] border border-[#ECDCCF] relative overflow-hidden">
            <div className="absolute top-2 right-3 text-4xl opacity-10 text-[#8C532E]">
              🐾
            </div>
            <p className="text-sm sm:text-base font-bold text-[#573F30] italic leading-relaxed text-center sm:text-left">
              {pet.quote}
            </p>
          </div>

          {/* Info Grid (Story & Stats) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Story / Bio */}
            <div className="md:col-span-2 p-5 rounded-2xl bg-[#FBF9F6] border border-[#EFE5DC] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2 text-xs font-bold text-[#8C532E] uppercase tracking-wider">
                  <Smile className="w-4 h-4 text-[#E87A5D]" />
                  <span>반려동물 소개 이야기</span>
                </div>
                <p className="text-sm text-[#4E3F35] leading-relaxed whitespace-pre-line mb-3">
                  {pet.bio}
                </p>
              </div>

              {/* Guardian's Note */}
              <div className="pt-3 border-t border-[#EFE5DC] flex items-start gap-2.5">
                <span className="text-lg">💌</span>
                <div>
                  <div className="text-xs font-bold text-[#6D5344]">반려인의 한마디</div>
                  <p className="text-xs text-[#7D6B5E] leading-relaxed italic">
                    &ldquo;{pet.guardianNote}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Profile Specs */}
            <div className="p-5 rounded-2xl bg-[#FBF9F6] border border-[#EFE5DC] flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3 text-xs font-bold text-[#8C532E] uppercase tracking-wider">
                <Calendar className="w-4 h-4 text-[#E87A5D]" />
                <span>프로필 상세 정보</span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between items-center py-1 border-b border-[#F0E6DD]">
                  <span className="text-[#8C7B6F]">생일 (추정)</span>
                  <span className="font-bold text-[#38281F]">{pet.birthdate}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-[#F0E6DD]">
                  <span className="text-[#8C7B6F]">현재 나이</span>
                  <span className="font-bold text-[#38281F]">{pet.age}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-[#F0E6DD]">
                  <span className="text-[#8C7B6F]">체중</span>
                  <span className="font-bold text-[#38281F]">{pet.weight}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-[#8C7B6F]">멍냥 MBTI</span>
                  <span className="font-bold text-[#E87A5D] bg-[#FDE8DF] px-2 py-0.5 rounded-md text-xs">
                    {pet.mbti}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Likes vs Dislikes Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Likes */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9F5] border border-[#DCECDC]">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                <h4 className="text-sm font-bold text-[#1B5E20]">
                  {pet.name.split(' ')[0]}가 제일 좋아하는 것
                </h4>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#2E7D32]">
                {pet.likes.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dislikes */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FDF5F5] border border-[#F6DDDD]">
              <div className="flex items-center gap-2 mb-3">
                <XCircle className="w-4 h-4 text-[#C62828]" />
                <h4 className="text-sm font-bold text-[#B71C1C]">
                  조금 무서워하거나 싫어하는 것
                </h4>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#C62828]">
                {pet.dislikes.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-rose-400 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
