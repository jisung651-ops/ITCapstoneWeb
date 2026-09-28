'use client';

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Heart, Send } from 'lucide-react';
import { GuestbookEntry, PetProfileData } from '../types';
import { soundEffects } from '../utils/audio';

interface GuestbookSectionProps {
  entries: GuestbookEntry[];
  pet: PetProfileData;
  onAddEntry: (entry: Omit<GuestbookEntry, 'id' | 'likes'>) => void;
  onLikeEntry: (id: string) => void;
}

const STAMP_OPTIONS = ['🐾', '🐶', '🐱', '💖', '🍖', '🐟', '✨', '🍠'];

export function GuestbookSection({
  entries,
  pet,
  onAddEntry,
  onLikeEntry,
}: GuestbookSectionProps) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [selectedPaw, setSelectedPaw] = useState('🐾');

  const petEntries = entries.filter((e) => e.petId === pet.id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;

    soundEffects.playPop();
    onAddEntry({
      petId: pet.id,
      author: author.trim(),
      avatarPaw: selectedPaw,
      message: message.trim(),
      date: '방금 전',
    });

    setMessage('');
  };

  return (
    <section id="guestbook-section" className="py-6">
      <div className="bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8 shadow-xs">
        {/* Section Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0E6] text-[#8C532E] text-xs font-bold mb-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>랜선 집사 사랑방</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#38281F]">
              {pet.name.split(' ')[0]}에게 응원 한마디 남기기 💌
            </h3>
          </div>
          <span className="text-xs text-[#8C7B6F] font-semibold bg-[#F5ECE1] px-3 py-1 rounded-full">
            총 {petEntries.length}개의 응원 메시지
          </span>
        </div>

        {/* Message Input Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#FAF5EE] rounded-2xl p-4 sm:p-5 border border-[#E8D9CB] mb-8"
        >
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] font-bold text-[#7D6B5E] mb-1">
                랜선 집사 닉네임
              </label>
              <input
                type="text"
                required
                maxLength={15}
                placeholder="예: 보리 랜선 이모"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-[#D8C7B8] focus:outline-none focus:ring-2 focus:ring-[#E87A5D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#7D6B5E] mb-1">
                도장 스티커 선택
              </label>
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D8C7B8]">
                {STAMP_OPTIONS.slice(0, 6).map((stamp) => (
                  <button
                    key={stamp}
                    type="button"
                    onClick={() => {
                      soundEffects.playPop();
                      setSelectedPaw(stamp);
                    }}
                    className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center transition-transform ${
                      selectedPaw === stamp
                        ? 'bg-[#E87A5D] text-white scale-110 shadow-xs'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    {stamp}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-3">
            <label className="block text-[11px] font-bold text-[#7D6B5E] mb-1">
              따뜻한 응원 글
            </label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder={`${pet.name.split(' ')[0]}에게 전하고 싶은 따뜻한 한마디를 적어주세요!`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white rounded-xl border border-[#D8C7B8] focus:outline-none focus:ring-2 focus:ring-[#E87A5D]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] text-white text-xs sm:text-sm font-bold shadow-xs transition-all flex items-center gap-2 active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>방명록 남기기</span>
            </button>
          </div>
        </form>

        {/* Message Feed */}
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {petEntries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-2xl bg-[#FCFAF7] border border-[#EFE5DA] flex items-start justify-between gap-3 hover:bg-[#F9F4EC] transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E6] border border-[#F6D7C2] flex items-center justify-center text-xl shadow-2xs flex-shrink-0">
                  {entry.avatarPaw}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs sm:text-sm font-bold text-[#38281F]">
                      {entry.author}
                    </span>
                    <span className="text-[11px] text-[#9E8E81]">{entry.date}</span>
                    {entry.treatSent && (
                      <span className="text-[10px] font-semibold text-[#B86236] bg-[#FDECE2] px-2 py-0.2 rounded-full">
                        {entry.treatSent} 선물함
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#4E3F35] leading-relaxed">
                    {entry.message}
                  </p>
                </div>
              </div>

              {/* Cheer Like */}
              <button
                onClick={() => {
                  soundEffects.playPop();
                  onLikeEntry(entry.id);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E8D8CB] hover:border-rose-300 text-xs text-[#6B5A4E] hover:text-rose-500 transition-colors shadow-2xs flex-shrink-0 active:scale-95"
              >
                <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                <span className="font-bold text-[11px]">{entry.likes}</span>
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
