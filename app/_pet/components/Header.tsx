'use client';

import { Volume2, VolumeX, Sparkles, Edit3 } from 'lucide-react';
import { PetProfileData } from '../types';
import { soundEffects } from '../utils/audio';

interface HeaderProps {
  pets: PetProfileData[];
  selectedPetId: string;
  onSelectPet: (id: string) => void;
  totalTreats: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenEditModal: () => void;
}

export function Header({
  pets,
  selectedPetId,
  onSelectPet,
  totalTreats,
  soundEnabled,
  onToggleSound,
  onOpenEditModal,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#EBDCCF] transition-all">
      <div className="max-w-6xl mx-auto px-4 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Logo & Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#E87A5D] text-white flex items-center justify-center shadow-sm text-xl font-bold">
            🐾
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-wider text-[#A05A32] uppercase">
                Online Pet Lounge
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 text-[11px] font-semibold bg-[#FDE8DF] text-[#C4552E] rounded-full">
                <Sparkles className="w-2.5 h-2.5" />
                랜선 자랑
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-[#38281F] leading-tight font-sans">
              우리 집 반려동물 랜선 자랑
            </h1>
          </div>
        </div>

        {/* Pet Switcher Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F2E8DC] rounded-2xl">
          {pets.map((pet) => {
            const isSelected = pet.id === selectedPetId;
            return (
              <button
                key={pet.id}
                id={`pet-tab-${pet.id}`}
                onClick={() => {
                  soundEffects.playPop();
                  onSelectPet(pet.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-white text-[#38281F] shadow-sm font-bold scale-[1.02]'
                    : 'text-[#7D6B5E] hover:text-[#38281F] hover:bg-white/40'
                }`}
              >
                <span>{pet.species === 'dog' ? '🐶' : '🐱'}</span>
                <span>{pet.name.split(' ')[0]}</span>
              </button>
            );
          })}

          <button
            id="edit-pet-profile-header-btn"
            onClick={onOpenEditModal}
            title="내 반려동물 정보 수정/등록"
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#8C532E] hover:bg-white/60 transition-colors flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">프로필 수정</span>
          </button>
        </div>

        {/* Action Counters & Sound */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF5EC] border border-[#FADCC7] text-[#8C461E] text-xs sm:text-sm font-bold shadow-xs">
            <span className="animate-pulse">🍖</span>
            <span>받은 간식</span>
            <span className="text-[#C4552E] font-black">{totalTreats.toLocaleString()}개</span>
          </div>

          <button
            id="sound-toggle-btn"
            onClick={onToggleSound}
            aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
            className="p-2 rounded-xl bg-white border border-[#EBDCCF] text-[#7D6B5E] hover:text-[#38281F] hover:border-[#D5BCAB] transition-colors shadow-xs"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#8C532E]" /> : <VolumeX className="w-4 h-4 text-[#B5A599]" />}
          </button>
        </div>
      </div>
    </header>
  );
}
