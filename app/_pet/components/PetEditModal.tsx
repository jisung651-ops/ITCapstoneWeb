'use client';

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { X, Save } from 'lucide-react';
import { PetProfileData, PetSpecies } from '../types';
import { soundEffects } from '../utils/audio';

interface PetEditModalProps {
  isOpen: boolean;
  pet: PetProfileData;
  onClose: () => void;
  onSave: (updatedPet: PetProfileData) => void;
}

export function PetEditModal({ isOpen, pet, onClose, onSave }: PetEditModalProps) {
  const [name, setName] = useState(pet.name);
  const [species, setSpecies] = useState<PetSpecies>(pet.species);
  const [breed, setBreed] = useState(pet.breed);
  const [age, setAge] = useState(pet.age);
  const [mbti, setMbti] = useState(pet.mbti);
  const [weight, setWeight] = useState(pet.weight);
  const [quote, setQuote] = useState(pet.quote);
  const [bio, setBio] = useState(pet.bio);
  const [guardianNote, setGuardianNote] = useState(pet.guardianNote);
  const [avatarUrl, setAvatarUrl] = useState(pet.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState(pet.bannerUrl);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    soundEffects.playChime();
    onSave({
      ...pet,
      name: name.trim(),
      species,
      breed: breed.trim(),
      age: age.trim(),
      mbti: mbti.trim(),
      weight: weight.trim(),
      quote: quote.trim(),
      bio: bio.trim(),
      guardianNote: guardianNote.trim(),
      avatarUrl: avatarUrl.trim(),
      bannerUrl: bannerUrl.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-[#EBDCCF] shadow-2xl p-6"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#F2E8DC] mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">✏️</span>
            <div>
              <h3 className="text-lg font-extrabold text-[#38281F]">
                반려동물 프로필 수정하기
              </h3>
              <p className="text-xs text-[#8C7B6F]">
                내 진짜 반려동물의 이름과 사진으로 바꿔보세요!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#8C7B6F] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          {/* Species choice */}
          <div className="flex gap-3">
            <label
              className={`flex-1 p-3 rounded-2xl border-2 text-center cursor-pointer font-bold transition-all ${
                species === 'dog'
                  ? 'border-[#E87A5D] bg-[#FDF1EB] text-[#C4552E]'
                  : 'border-[#EBDCCF] bg-white text-[#7D6B5E]'
              }`}
            >
              <input
                type="radio"
                name="species"
                value="dog"
                checked={species === 'dog'}
                onChange={() => setSpecies('dog')}
                className="hidden"
              />
              🐶 강아지
            </label>
            <label
              className={`flex-1 p-3 rounded-2xl border-2 text-center cursor-pointer font-bold transition-all ${
                species === 'cat'
                  ? 'border-[#E87A5D] bg-[#FDF1EB] text-[#C4552E]'
                  : 'border-[#EBDCCF] bg-white text-[#7D6B5E]'
              }`}
            >
              <input
                type="radio"
                name="species"
                value="cat"
                checked={species === 'cat'}
                onChange={() => setSpecies('cat')}
                className="hidden"
              />
              🐱 고양이
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6D5344] mb-1">
                이름 *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6D5344] mb-1">
                품종
              </label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6D5344] mb-1">
                나이
              </label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6D5344] mb-1">
                몸무게
              </label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6D5344] mb-1">
                MBTI/성격
              </label>
              <input
                type="text"
                value={mbti}
                onChange={(e) => setMbti(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6D5344] mb-1">
              대표 프로필 사진 URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6D5344] mb-1">
              배경 커버 사진 URL
            </label>
            <input
              type="url"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6D5344] mb-1">
              대표 한 줄 어록
            </label>
            <input
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6D5344] mb-1">
              상세 소개글
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6D5344] mb-1">
              반려인의 한마디 편지
            </label>
            <input
              type="text"
              value={guardianNote}
              onChange={(e) => setGuardianNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
            />
          </div>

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
              className="flex-1 py-2.5 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>저장하기</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
