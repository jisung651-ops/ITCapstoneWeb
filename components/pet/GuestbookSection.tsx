'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { MessageSquare, Heart, Send, Trash2 } from 'lucide-react';
import type { GuestbookEntry, Pet, Viewer } from '@/lib/types';
import { addGuestbookEntry, deleteGuestbookEntry, toggleGuestbookLike } from '@/lib/actions';
import { timeAgo } from '@/lib/week';
import { soundEffects } from '@/lib/audio';

interface GuestbookSectionProps {
  pet: Pet;
  entries: GuestbookEntry[];
  viewer: Viewer | null;
  isOwner: boolean;
  likedEntryIds: string[];
  lastTreat: string | null;
  loginHref: string;
}

const STAMPS = ['🐾', '🐶', '🐱', '💖', '🍖', '🐟'];

export function GuestbookSection({ pet, entries, viewer, isOwner, likedEntryIds, lastTreat, loginHref }: GuestbookSectionProps) {
  const [message, setMessage] = useState('');
  const [stamp, setStamp] = useState('🐾');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [likes, setLikes] = useState<Record<string, { liked: boolean; count: number }>>({});

  const likeOf = (e: GuestbookEntry) => likes[e.id] ?? { liked: likedEntryIds.includes(e.id), count: e.like_count };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setBusy(true);
    setError('');
    const result = await addGuestbookEntry({ petId: pet.id, slug: pet.slug, stamp, message, treatSent: lastTreat });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    soundEffects.playPop();
    setMessage('');
  };

  const handleLike = async (entry: GuestbookEntry) => {
    if (!viewer) {
      setError('로그인하면 응원에 공감할 수 있어요.');
      return;
    }
    soundEffects.playPop();
    const current = likeOf(entry);
    const next = { liked: !current.liked, count: current.count + (current.liked ? -1 : 1) };
    setLikes((prev) => ({ ...prev, [entry.id]: next }));
    const result = await toggleGuestbookLike(entry.id, next.liked);
    if (!result.ok) setLikes((prev) => ({ ...prev, [entry.id]: current }));
  };

  const handleDelete = async (entry: GuestbookEntry) => {
    if (!window.confirm('이 응원 메시지를 삭제할까요?')) return;
    const result = await deleteGuestbookEntry(entry.id, pet.slug);
    if (!result.ok) setError(result.error);
  };

  return (
    <section id="guestbook-section" className="py-6">
      <div className="bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0E6] text-[#8C532E] text-xs font-bold mb-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>랜선 집사 사랑방</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#38281F]">{pet.name}에게 응원 한마디 남기기 💌</h2>
          </div>
          <span className="text-xs text-[#8C7B6F] font-semibold bg-[#F5ECE1] px-3 py-1 rounded-full">
            응원 메시지 {entries.length}개
          </span>
        </div>

        {viewer ? (
          <form onSubmit={handleSubmit} className="bg-[#FAF5EE] rounded-2xl p-4 sm:p-5 border border-[#E8D9CB] mb-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <p className="text-xs font-bold text-[#7D6B5E]">
                <span className="text-[#38281F]">{viewer.nickname}</span> 님으로 남겨요
              </p>
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D8C7B8]" role="radiogroup" aria-label="도장 스티커">
                {STAMPS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={stamp === s}
                    onClick={() => {
                      soundEffects.playPop();
                      setStamp(s);
                    }}
                    className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center ${
                      stamp === s ? 'bg-[#E87A5D] scale-110 shadow-xs' : 'hover:bg-gray-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <label className="block mb-3">
              <span className="sr-only">응원 메시지</span>
              <input
                type="text"
                required
                maxLength={100}
                placeholder={`${pet.name}에게 전하고 싶은 따뜻한 한마디를 적어주세요!`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white rounded-xl border border-[#D8C7B8] focus:outline-none focus:ring-2 focus:ring-[#E87A5D]"
              />
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#A69385]">{lastTreat ? `🍖 ${lastTreat} 선물 기록이 함께 남아요` : ''}</span>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] disabled:opacity-60 text-white text-sm font-bold flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>방명록 남기기</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-[#FAF5EE] rounded-2xl p-5 border border-[#E8D9CB] mb-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-[#6D5344] font-bold">로그인하고 {pet.name}에게 응원 메시지를 남겨주세요!</p>
            <Link href={loginHref} className="px-5 py-2 rounded-xl bg-[#E87A5D] text-white text-sm font-bold">
              3초 만에 로그인
            </Link>
          </div>
        )}

        {error && <p role="alert" className="mb-4 text-xs font-bold text-rose-600">{error}</p>}

        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {entries.length === 0 && <p className="text-center text-sm text-[#A69385] py-6">첫 응원 메시지를 남겨주세요!</p>}
          {entries.map((entry) => {
            const like = likeOf(entry);
            const canDelete = viewer && (viewer.id === entry.author_id || isOwner);
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-[#FCFAF7] border border-[#EFE5DA] flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#FFF0E6] border border-[#F6D7C2] flex items-center justify-center text-xl flex-shrink-0">
                    {entry.stamp}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
                      <span className="text-sm font-bold text-[#38281F]">{entry.author_name}</span>
                      <span className="text-[11px] text-[#9E8E81]">{timeAgo(entry.created_at)}</span>
                      {entry.treat_sent && (
                        <span className="text-[10px] font-semibold text-[#B86236] bg-[#FDECE2] px-2 rounded-full">
                          {entry.treat_sent} 선물함
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#4E3F35] leading-relaxed break-words">{entry.message}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLike(entry)}
                    aria-pressed={like.liked}
                    aria-label="공감"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E8D8CB] hover:border-rose-300 text-xs text-[#6B5A4E]"
                  >
                    <Heart className={`w-3 h-3 text-rose-500 ${like.liked ? 'fill-rose-500' : ''}`} />
                    <span className="font-bold text-[11px]">{like.count}</span>
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(entry)}
                      aria-label="삭제"
                      className="p-1 text-[#B5A599] hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
