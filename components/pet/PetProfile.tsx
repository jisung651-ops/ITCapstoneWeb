'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Smile, CheckCircle2, XCircle, HandHeart, Edit3, Award, Flame } from 'lucide-react';
import type { Pet } from '@/lib/types';
import { frameById } from '@/lib/frames';
import { ageFromBirthdate } from '@/lib/week';
import { soundEffects } from '@/lib/audio';

interface PetProfileProps {
  pet: Pet;
  isOwner: boolean;
  patTotal: number;
  onPat: () => void;
  onScrollToTreats: () => void;
}

const DOG_RESPONSES = [
  '헤헤~ 턱 밑 쓰다듬어주는 게 제일 좋아요! 멍멍 🐶',
  '기분 최고! 꼬리 살랑살랑 모드 가동 중 💖',
  '랜선 집사님의 손길은 솜사탕처럼 부드럽다 멍!',
  '배 까뒤집고 눕고 싶어요! 더 만져주세요 헤헤',
];
const CAT_RESPONSES = [
  '골골골골... 턱 밑을 긁어주는 손길이 제법 맘에 든다냥 🐱',
  '눈을 지그시 감고 골골송 2절 완창 중이다냥 ✨',
  '이마를 슬쩍 부벼본다냥. 집사 자격 합격!',
  '냥~ 나른하고 따뜻해서 졸음이 솔솔 온다냥 💤',
];

function formatBirthdate(date: string | null) {
  if (!date) return '비밀';
  const [y, m, d] = date.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

export function PetProfile({ pet, isOwner, patTotal, onPat, onScrollToTreats }: PetProfileProps) {
  const [sessionPats, setSessionPats] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [reaction, setReaction] = useState('');
  const responses = pet.species === 'dog' ? DOG_RESPONSES : CAT_RESPONSES;
  const age = ageFromBirthdate(pet.birthdate);
  const frame = frameById(pet.frame);
  const specs = [pet.breed, age, pet.weight].filter(Boolean).join(' · ');

  const handlePat = (e: MouseEvent<HTMLButtonElement>) => {
    soundEffects.playPurr();
    setSessionPats((n) => n + 1);
    onPat();

    const rect = e.currentTarget.getBoundingClientRect();
    const burst = { id: Date.now() + Math.random(), x: e.clientX - rect.left, y: e.clientY - rect.top };
    setBursts((prev) => [...prev.slice(-6), burst]);
    setReaction(responses[Math.floor(Math.random() * responses.length)]);
    setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== burst.id)), 1200);
  };

  return (
    <section id="pet-profile-section" className="relative">
      <div className="bg-white rounded-3xl border border-[#EBDCCF] shadow-sm overflow-hidden">
        <div className="relative h-44 sm:h-56 w-full overflow-hidden bg-[#F3E7DC]">
          {pet.banner_url && (
            <img
              src={pet.banner_url}
              alt={`${pet.name} 커버`}
              className="w-full h-full object-cover object-center brightness-[0.92]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-bold text-[#38281F] shadow-xs flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#E87A5D]" />
              {pet.species === 'dog' ? '우리 집 댕댕이' : '우리 집 냥냥이'}
            </span>
            {isOwner && (
              <Link
                href={`/pet/${pet.slug}/edit`}
                className="px-3 py-1 bg-white/90 hover:bg-white backdrop-blur-md rounded-full text-xs font-bold text-[#644B39] shadow-xs flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>편집</span>
              </Link>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-8 pb-8 pt-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 mb-6 relative">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left w-full sm:w-auto">
              <button
                type="button"
                onClick={handlePat}
                title="클릭해서 쓰담쓰담 해주세요!"
                aria-label={`${pet.name} 쓰담쓰담 하기`}
                className="relative cursor-pointer group select-none -mt-16 sm:-mt-20 shrink-0 z-10"
              >
                <div
                  className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-4 border-white shadow-md bg-[#FAF4ED] transition-transform group-hover:scale-105 group-active:scale-95 ${frame?.className ?? ''}`}
                >
                  {pet.avatar_url ? (
                    <img src={pet.avatar_url} alt={pet.name} className="w-full h-full object-cover object-center" />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center text-5xl">
                      {pet.species === 'dog' ? '🐶' : '🐱'}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 bg-[#38281F]/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs transition-opacity flex items-center gap-1">
                      <HandHeart className="w-3 h-3 text-[#FFA07A]" /> 쓰담쓰담
                    </span>
                  </div>
                </div>

                <AnimatePresence>
                  {bursts.map((b) => (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 1, scale: 0.6, y: 0 }}
                      animate={{ opacity: 0, scale: 1.8, y: -65 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                      className="absolute pointer-events-none text-2xl z-30"
                      style={{ left: b.x, top: b.y }}
                    >
                      💖
                    </motion.div>
                  ))}
                </AnimatePresence>

                <span className="absolute -bottom-2 -right-2 bg-[#E87A5D] text-white p-1.5 rounded-xl shadow-xs text-sm">
                  {frame?.emoji ?? (pet.species === 'dog' ? '🐶' : '🐱')}
                </span>
              </button>

              <div className="pt-1 sm:pt-3">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] tracking-tight">{pet.name}</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4E9DF] text-[#8C532E]">
                    {pet.gender}
                  </span>
                  {pet.mbti && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E8F3EB] text-[#2F6F47]">
                      {pet.mbti}
                    </span>
                  )}
                </div>
                {specs && <p className="text-sm font-medium text-[#7D6B5E] mb-2">{specs}</p>}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                  {pet.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium text-[#7D6B5E] bg-[#F7F2EB] px-2.5 py-0.5 rounded-lg border border-[#EBDCCF]/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center sm:justify-end pt-1 sm:pt-3">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  onScrollToTreats();
                }}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4 text-amber-200" />
                <span>간식 주러 가기</span>
              </button>
            </div>
          </div>

          <AnimatePresence>
            {reaction && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-5 p-3.5 bg-[#FFF9F3] border border-[#FADCC7] rounded-2xl flex items-center gap-3 shadow-xs"
              >
                <span className="text-2xl">✨</span>
                <p className="text-xs sm:text-sm font-bold text-[#8C461E]">{reaction}</p>
                <span className="ml-auto text-[11px] font-semibold text-[#B87042] bg-[#FDEBDD] px-2 py-0.5 rounded-full whitespace-nowrap">
                  내 쓰담 {sessionPats}회 · 누적 {patTotal.toLocaleString()}회
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {pet.quote && (
            <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#FAF4ED] border border-[#ECDCCF] relative overflow-hidden">
              <div className="absolute top-2 right-3 text-4xl opacity-10 text-[#8C532E]">🐾</div>
              <p className="text-sm sm:text-base font-bold text-[#573F30] italic leading-relaxed text-center sm:text-left">
                {pet.quote}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="md:col-span-2 p-5 rounded-2xl bg-[#FBF9F6] border border-[#EFE5DC] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2 text-xs font-bold text-[#8C532E] uppercase tracking-wider">
                  <Smile className="w-4 h-4 text-[#E87A5D]" />
                  <span>반려동물 소개 이야기</span>
                </div>
                <p className="text-sm text-[#4E3F35] leading-relaxed whitespace-pre-line mb-3">
                  {pet.bio || '아직 소개글이 없어요.'}
                </p>
              </div>
              {pet.guardian_note && (
                <div className="pt-3 border-t border-[#EFE5DC] flex items-start gap-2.5">
                  <span className="text-lg">💌</span>
                  <div>
                    <div className="text-xs font-bold text-[#6D5344]">반려인의 한마디</div>
                    <p className="text-xs text-[#7D6B5E] leading-relaxed italic">&ldquo;{pet.guardian_note}&rdquo;</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[#FBF9F6] border border-[#EFE5DC]">
              <div className="flex items-center gap-2 mb-3 text-xs font-bold text-[#8C532E] uppercase tracking-wider">
                <Calendar className="w-4 h-4 text-[#E87A5D]" />
                <span>프로필 상세 정보</span>
              </div>
              <dl className="space-y-2.5 text-xs sm:text-sm">
                {[
                  ['생일', formatBirthdate(pet.birthdate)],
                  ['현재 나이', age || '비밀'],
                  ['체중', pet.weight || '비밀'],
                  ['멍냥 MBTI', pet.mbti || '알아가는 중'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center py-1 border-b last:border-b-0 border-[#F0E6DD]">
                    <dt className="text-[#8C7B6F]">{label}</dt>
                    <dd className="font-bold text-[#38281F]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {(pet.likes.length > 0 || pet.dislikes.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9F5] border border-[#DCECDC]">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                  <h2 className="text-sm font-bold text-[#1B5E20]">{pet.name}(이)가 제일 좋아하는 것</h2>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#2E7D32]">
                  {pet.likes.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FDF5F5] border border-[#F6DDDD]">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-4 h-4 text-[#C62828]" />
                  <h2 className="text-sm font-bold text-[#B71C1C]">조금 무서워하거나 싫어하는 것</h2>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#C62828]">
                  {pet.dislikes.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-rose-400 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
