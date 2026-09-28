'use client';

import { useState, MouseEvent, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Camera,
  MapPin,
  Calendar,
  Plus,
  X,
} from 'lucide-react';
import { GalleryPhoto, PetProfileData } from '../types';
import { soundEffects } from '../utils/audio';

interface PhotoGalleryProps {
  photos: GalleryPhoto[];
  pet: PetProfileData;
  onLikePhoto: (photoId: string) => void;
  onAddPhoto: (photo: Omit<GalleryPhoto, 'id' | 'likesCount'>) => void;
}

export function PhotoGallery({
  photos,
  pet,
  onLikePhoto,
  onAddPhoto,
}: PhotoGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<string>('전체');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // New photo form state
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<'산책' | '낮잠' | '먹방' | '애교' | '인생샷'>('산책');
  const [newCaption, setNewCaption] = useState('');
  const [newLocation, setNewLocation] = useState('');

  const categories = ['전체', '산책', '낮잠', '먹방', '애교', '인생샷'];

  const filteredPhotos = photos.filter((p) => {
    if (p.petId !== pet.id) return false;
    if (activeCategory === '전체') return true;
    return p.category === activeCategory;
  });

  const handleLike = (e: MouseEvent, photoId: string) => {
    e.stopPropagation();
    soundEffects.playPop();
    onLikePhoto(photoId);
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    soundEffects.playChime();
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
      today.getDate()
    ).padStart(2, '0')}`;

    onAddPhoto({
      petId: pet.id,
      title: newTitle.trim(),
      imageUrl: newUrl.trim(),
      category: newCategory,
      date: dateStr,
      caption: newCaption.trim() || '귀여운 오늘의 순간!',
      location: newLocation.trim() || undefined,
    });

    // Reset form
    setNewTitle('');
    setNewUrl('');
    setNewCaption('');
    setNewLocation('');
    setIsAddModalOpen(false);
  };

  return (
    <section id="photo-gallery-section" className="py-6">
      {/* Section Heading */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5ECE1] text-[#8C532E] text-xs font-bold mb-2">
            <Camera className="w-3.5 h-3.5" />
            <span>귀여운 찰나의 기록</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] tracking-tight">
            {pet.name.split(' ')[0]}의 일상 사진첩 📸
          </h3>
          <p className="text-xs sm:text-sm text-[#7D6B5E] mt-1">
            혼자 보기 아까운 심쿵 순간들을 모아봤어요. 사진을 눌러 자세한 일기를 확인해보세요!
          </p>
        </div>

        {/* Add photo button */}
        <button
          id="add-photo-btn"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-[#38281F] hover:bg-[#251A14] text-white text-xs sm:text-sm font-bold shadow-xs transition-all flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>사진 추가하기</span>
        </button>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              id={`filter-category-${cat}`}
              onClick={() => {
                soundEffects.playPop();
                setActiveCategory(cat);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-[#E87A5D] text-white shadow-xs'
                  : 'bg-white text-[#7D6B5E] border border-[#EBDCCF] hover:border-[#D5BCAB]'
              }`}
            >
              #{cat}
            </button>
          );
        })}
      </div>

      {/* Gallery Cards Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#EBDCCF] p-8">
          <span className="text-4xl mb-3 block">🐾</span>
          <h4 className="text-base font-bold text-[#38281F] mb-1">
            아직 등록된 사진이 없어요
          </h4>
          <p className="text-xs text-[#8C7B6F] mb-4">
            상단의 &lsquo;사진 추가하기&rsquo;를 눌러 {pet.name.split(' ')[0]}의 첫 순간을 기록해보세요!
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-[#E87A5D] text-white text-xs font-bold rounded-xl"
          >
            사진 등록하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredPhotos.map((photo, index) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => {
                soundEffects.playPop();
                setSelectedPhoto(photo);
              }}
              className="group bg-white rounded-3xl p-3 sm:p-3.5 border border-[#EBDCCF] hover:border-[#DFC8B7] shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden"
            >
              {/* Photo Area */}
              <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-[#FAF3ED] mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 입력한 임의의 외부 URL도 표시해야 해서 next/image 대신 img 사용 */}
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />

                {/* Tag pill on photo */}
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-black/50 text-white backdrop-blur-xs">
                  #{photo.category}
                </span>

                {/* Like button on photo */}
                <button
                  onClick={(e) => handleLike(e, photo.id)}
                  aria-label="좋아요"
                  className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white text-rose-500 shadow-sm backdrop-blur-xs transition-transform active:scale-125 flex items-center gap-1.5"
                >
                  <Heart className="w-3.5 h-3.5 fill-rose-500" />
                  <span className="text-[11px] font-bold text-[#38281F]">
                    {photo.likesCount}
                  </span>
                </button>
              </div>

              {/* Text Info */}
              <div className="px-1.5 pb-1">
                <h4 className="text-sm font-bold text-[#38281F] group-hover:text-[#E87A5D] transition-colors line-clamp-1 mb-1">
                  {photo.title}
                </h4>
                <p className="text-xs text-[#7D6B5E] line-clamp-2 leading-relaxed mb-3">
                  {photo.caption}
                </p>

                <div className="flex items-center justify-between text-[11px] text-[#A69385] pt-2 border-t border-[#F2E8DC]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {photo.date}
                  </span>
                  {photo.location && (
                    <span className="flex items-center gap-1 truncate max-w-[120px]">
                      <MapPin className="w-3 h-3 text-[#E87A5D]" />
                      {photo.location}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox / Full Photo Detail Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#EADACD] shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Photo */}
              <div className="w-full max-h-[420px] bg-black overflow-hidden flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 입력한 임의의 외부 URL도 표시해야 해서 next/image 대신 img 사용 */}
                <img
                  src={selectedPhoto.imageUrl}
                  alt={selectedPhoto.title}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FDE8DF] text-[#C4552E]">
                      #{selectedPhoto.category}
                    </span>
                    <span className="text-xs text-[#8C7B6F] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {selectedPhoto.date}
                    </span>
                  </div>

                  <button
                    onClick={(e) => handleLike(e, selectedPhoto.id)}
                    className="px-3 py-1.5 rounded-full bg-[#FFF0F0] border border-[#FCD4D4] text-rose-500 text-xs font-bold flex items-center gap-1.5 transition-transform active:scale-95"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                    <span>좋아요 {selectedPhoto.likesCount}</span>
                  </button>
                </div>

                <h3 className="text-xl font-extrabold text-[#38281F] mb-3">
                  {selectedPhoto.title}
                </h3>

                <p className="text-sm text-[#574336] leading-relaxed mb-4 whitespace-pre-line bg-[#FAF5EE] p-4 rounded-2xl border border-[#F0E4D8]">
                  {selectedPhoto.caption}
                </p>

                {selectedPhoto.location && (
                  <div className="flex items-center gap-1.5 text-xs text-[#8C7B6F]">
                    <MapPin className="w-4 h-4 text-[#E87A5D]" />
                    <span>위치: <strong>{selectedPhoto.location}</strong></span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Photo Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#EBDCCF] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#FDE8DF] text-[#C4552E] flex items-center justify-center font-bold">
                    📸
                  </div>
                  <h4 className="text-lg font-bold text-[#38281F]">새 일상 사진 올리기</h4>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg text-[#8C7B6F] hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#6D5344] mb-1">
                    사진 제목 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 공원에서 신나게 질주 중!"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#D5C2B1] focus:outline-none focus:ring-2 focus:ring-[#E87A5D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6D5344] mb-1">
                    이미지 URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#D5C2B1] focus:outline-none focus:ring-2 focus:ring-[#E87A5D]"
                  />
                  <span className="text-[11px] text-[#A69385] mt-1 block">
                    웹에 있는 고화질 이미지 링크를 붙여넣어 주세요.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#6D5344] mb-1">
                      카테고리
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(
                          e.target.value as '산책' | '낮잠' | '먹방' | '애교' | '인생샷'
                        )
                      }
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#D5C2B1] focus:outline-none focus:ring-2 focus:ring-[#E87A5D] bg-white"
                    >
                      <option value="산책">산책</option>
                      <option value="낮잠">낮잠</option>
                      <option value="먹방">먹방</option>
                      <option value="애교">애교</option>
                      <option value="인생샷">인생샷</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6D5344] mb-1">
                      촬영 장소 (선택)
                    </label>
                    <input
                      type="text"
                      placeholder="예: 거실 해먹"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#D5C2B1] focus:outline-none focus:ring-2 focus:ring-[#E87A5D]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6D5344] mb-1">
                    추억 일기 / 설명
                  </label>
                  <textarea
                    rows={3}
                    placeholder="이 사진을 찍을 때의 귀여운 에피소드를 적어주세요."
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-[#D5C2B1] focus:outline-none focus:ring-2 focus:ring-[#E87A5D] resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-[#D5C2B1] text-xs font-bold text-[#6D5344] hover:bg-[#FAF6F0]"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] text-white text-xs font-bold shadow-xs"
                  >
                    등록 완료
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
