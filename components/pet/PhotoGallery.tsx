'use client';

import { useState, type FormEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Camera, MapPin, Calendar, Plus, X, Trash2, Trophy } from 'lucide-react';
import { PHOTO_CATEGORIES, type Pet, type Photo, type PhotoCategory } from '@/lib/types';
import type { Challenge } from '@/lib/challenges';
import { addPhoto, deletePhoto, togglePhotoLike } from '@/lib/actions';
import { uploadImage } from '@/lib/upload';
import { formatKoreanDate } from '@/lib/week';
import { soundEffects } from '@/lib/audio';

interface PhotoGalleryProps {
  pet: Pet;
  photos: Photo[];
  isOwner: boolean;
  isLoggedIn: boolean;
  likedPhotoIds: string[];
  challenge: Challenge;
  loginHref: string;
}

type LikeState = Record<string, { liked: boolean; count: number }>;

export function PhotoGallery({ pet, photos, isOwner, isLoggedIn, likedPhotoIds, challenge, loginHref }: PhotoGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<'전체' | PhotoCategory>('전체');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [likes, setLikes] = useState<LikeState>({});
  const [notice, setNotice] = useState('');

  const likeOf = (photo: Photo) =>
    likes[photo.id] ?? { liked: likedPhotoIds.includes(photo.id), count: photo.like_count };

  const filtered = photos.filter((p) => activeCategory === '전체' || p.category === activeCategory);
  const selected = photos.find((p) => p.id === selectedId) ?? null;

  const handleLike = async (e: MouseEvent, photo: Photo) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      setNotice('로그인하면 좋아요를 누를 수 있어요.');
      return;
    }
    soundEffects.playPop();
    const current = likeOf(photo);
    const next = { liked: !current.liked, count: current.count + (current.liked ? -1 : 1) };
    setLikes((prev) => ({ ...prev, [photo.id]: next }));
    const result = await togglePhotoLike(photo.id, next.liked);
    if (!result.ok) {
      setLikes((prev) => ({ ...prev, [photo.id]: current }));
      setNotice(result.error);
    }
  };

  const handleDelete = async (photo: Photo) => {
    if (!window.confirm('이 사진을 삭제할까요?')) return;
    const result = await deletePhoto(photo.id, pet.slug);
    if (result.ok) setSelectedId(null);
    else setNotice(result.error);
  };

  return (
    <section id="photo-gallery-section" className="py-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5ECE1] text-[#8C532E] text-xs font-bold mb-2">
            <Camera className="w-3.5 h-3.5" />
            <span>귀여운 찰나의 기록</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] tracking-tight">{pet.name}의 일상 사진첩 📸</h2>
          <p className="text-xs sm:text-sm text-[#7D6B5E] mt-1">사진을 눌러 자세한 일기를 확인해보세요!</p>
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#38281F] hover:bg-[#251A14] text-white text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>사진 올리기</span>
          </button>
        )}
      </div>

      {notice && (
        <div role="status" className="mb-4 p-3 rounded-2xl bg-[#FFF5EC] border border-[#FADCC7] text-xs font-bold text-[#8C461E] flex items-center justify-between gap-2">
          <span>{notice}</span>
          {!isLoggedIn && (
            <Link href={loginHref} className="px-3 py-1 rounded-lg bg-[#E87A5D] text-white whitespace-nowrap">
              로그인
            </Link>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
        {(['전체', ...PHOTO_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={activeCategory === cat}
            onClick={() => {
              soundEffects.playPop();
              setActiveCategory(cat);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'bg-[#E87A5D] text-white shadow-xs'
                : 'bg-white text-[#7D6B5E] border border-[#EBDCCF] hover:border-[#D5BCAB]'
            }`}
          >
            #{cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#EBDCCF] p-8">
          <span className="text-4xl mb-3 block">🐾</span>
          <p className="text-base font-bold text-[#38281F] mb-1">아직 등록된 사진이 없어요</p>
          {isOwner && (
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="mt-3 px-4 py-2 bg-[#E87A5D] text-white text-xs font-bold rounded-xl"
            >
              첫 사진 올리기
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {filtered.map((photo, index) => {
            const like = likeOf(photo);
            return (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 8) * 0.05 }}
                className="group bg-white rounded-3xl p-2.5 sm:p-3.5 border border-[#EBDCCF] hover:border-[#DFC8B7] shadow-xs hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playPop();
                    setSelectedId(photo.id);
                  }}
                  className="block w-full text-left"
                >
                  <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-[#FAF3ED] mb-3">
                    <img
                      src={photo.image_url}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-black/50 text-white">
                      #{photo.category}
                    </span>
                    {photo.challenge_week && (
                      <span className="absolute top-2.5 right-2.5 p-1 rounded-full bg-amber-400 text-white" title="챌린지 참여작">
                        <Trophy className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="px-1.5">
                    <h3 className="text-sm font-bold text-[#38281F] group-hover:text-[#E87A5D] line-clamp-1 mb-1">{photo.title}</h3>
                    <p className="hidden sm:block text-xs text-[#7D6B5E] line-clamp-2 leading-relaxed mb-3">{photo.caption}</p>
                  </div>
                </button>
                <div className="flex items-center justify-between text-[11px] text-[#A69385] pt-2 px-1.5 border-t border-[#F2E8DC]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatKoreanDate(photo.created_at)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleLike(e, photo)}
                    aria-pressed={like.liked}
                    aria-label="좋아요"
                    className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-rose-50 text-rose-500 active:scale-110"
                  >
                    <Heart className={`w-3.5 h-3.5 ${like.liked ? 'fill-rose-500' : ''}`} />
                    <span className="font-bold text-[#38281F]">{like.count.toLocaleString()}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs" onClick={() => setSelectedId(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#EADACD] shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="닫기"
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-full max-h-[420px] bg-black overflow-hidden flex items-center justify-center">
                <img src={selected.image_url} alt={selected.title} className="w-full h-full object-contain" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FDE8DF] text-[#C4552E]">#{selected.category}</span>
                    <span className="text-xs text-[#8C7B6F] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatKoreanDate(selected.created_at)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleLike(e, selected)}
                    aria-pressed={likeOf(selected).liked}
                    className="px-3 py-1.5 rounded-full bg-[#FFF0F0] border border-[#FCD4D4] text-rose-500 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Heart className={`w-4 h-4 ${likeOf(selected).liked ? 'fill-current' : ''}`} />
                    <span>좋아요 {likeOf(selected).count.toLocaleString()}</span>
                  </button>
                </div>
                <h3 className="text-xl font-extrabold text-[#38281F] mb-3">{selected.title}</h3>
                {selected.caption && (
                  <p className="text-sm text-[#574336] leading-relaxed mb-4 whitespace-pre-line bg-[#FAF5EE] p-4 rounded-2xl border border-[#F0E4D8]">
                    {selected.caption}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  {selected.location ? (
                    <div className="flex items-center gap-1.5 text-xs text-[#8C7B6F]">
                      <MapPin className="w-4 h-4 text-[#E87A5D]" />
                      <span>
                        위치: <strong>{selected.location}</strong>
                      </span>
                    </div>
                  ) : (
                    <span />
                  )}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleDelete(selected)}
                      className="text-xs text-[#A69385] hover:text-rose-600 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> 삭제
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddOpen && <AddPhotoModal pet={pet} challenge={challenge} onClose={() => setIsAddOpen(false)} />}
      </AnimatePresence>
    </section>
  );
}

const inputClass =
  'w-full px-3.5 py-2 text-sm rounded-xl border border-[#D5C2B1] focus:outline-none focus:ring-2 focus:ring-[#E87A5D] bg-white';

function AddPhotoModal({ pet, challenge, onClose }: { pet: Pet; challenge: Challenge; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PhotoCategory>('인생샷');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [joinChallenge, setJoinChallenge] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('사진을 골라 주세요.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const imageUrl = await uploadImage(file);
      const result = await addPhoto({ petId: pet.id, slug: pet.slug, title, imageUrl, category, caption, location, joinChallenge });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      soundEffects.playChime();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '사진을 올리지 못했어요.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        role="dialog"
        aria-modal="true"
        aria-label="새 일상 사진 올리기"
        className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 border border-[#EBDCCF] shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[#38281F]">📸 새 일상 사진 올리기</h3>
          <button type="button" onClick={onClose} aria-label="닫기" className="p-1 rounded-lg text-[#8C7B6F] hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <label className="block cursor-pointer">
            <span className="block text-xs font-bold text-[#6D5344] mb-1">사진 *</span>
            <div className="aspect-4/3 w-full rounded-2xl border-2 border-dashed border-[#D5C2B1] bg-[#FAF5EE] overflow-hidden flex items-center justify-center">
              {preview ? (
                <img src={preview} alt="선택한 사진 미리보기" className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm text-[#8C7B6F] font-bold">눌러서 사진 고르기</span>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setFile(f);
                if (preview) URL.revokeObjectURL(preview);
                setPreview(f ? URL.createObjectURL(f) : '');
              }}
            />
          </label>

          <label className="block">
            <span className="block text-xs font-bold text-[#6D5344] mb-1">사진 제목 *</span>
            <input
              type="text"
              required
              maxLength={40}
              placeholder="예: 공원에서 신나게 질주 중!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-bold text-[#6D5344] mb-1">카테고리</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as PhotoCategory)} className={inputClass}>
                {PHOTO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-bold text-[#6D5344] mb-1">촬영 장소</span>
              <input
                type="text"
                maxLength={30}
                placeholder="예: 거실 해먹"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-bold text-[#6D5344] mb-1">추억 일기</span>
            <textarea
              rows={3}
              maxLength={300}
              placeholder="이 사진을 찍을 때의 귀여운 에피소드를 적어주세요."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </label>

          <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FFF8E6] border border-[#F6E0A8] cursor-pointer">
            <input
              type="checkbox"
              checked={joinChallenge}
              onChange={(e) => setJoinChallenge(e.target.checked)}
              className="mt-0.5 accent-[#E87A5D]"
            />
            <span className="text-xs text-[#6D5344]">
              <strong className="block text-[#8C532E]">
                {challenge.emoji} 이번 주 챌린지 {challenge.hashtag} 참여하기
              </strong>
              {challenge.title} — 좋아요를 가장 많이 받으면 이번 주 1등!
            </span>
          </label>

          {error && <p role="alert" className="text-xs font-bold text-rose-600">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#D5C2B1] text-xs font-bold text-[#6D5344] hover:bg-[#FAF6F0]"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2.5 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] disabled:opacity-60 text-white text-xs font-bold"
            >
              {busy ? '올리는 중…' : '등록 완료'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
