'use client';

import { useState, useEffect } from 'react';
import { PetProfileData, GalleryPhoto, TreatItem, GuestbookEntry } from './types';
import {
  INITIAL_PETS,
  INITIAL_GALLERY,
  INITIAL_GUESTBOOK,
} from './data/mockPets';
import { Header } from './components/Header';
import { PetProfile } from './components/PetProfile';
import { TreatStation } from './components/TreatStation';
import { PhotoGallery } from './components/PhotoGallery';
import { GuestbookSection } from './components/GuestbookSection';
import { PetEditModal } from './components/PetEditModal';
import { soundEffects } from './utils/audio';
import { ArrowUp, Share2, Check } from 'lucide-react';

export default function App() {
  // 1. Pets state with localStorage
  const [pets, setPets] = useState<PetProfileData[]>(() => {
    const saved = localStorage.getItem('pet_showcase_pets_v5');
    if (saved) {
      try {
        const parsed: PetProfileData[] = JSON.parse(saved);
        // Ensure both Bori and Munji avatars/banners match the consistent breed photos
        return parsed.map((p) => {
          const initial = INITIAL_PETS.find((ip) => ip.id === p.id);
          if (initial) {
            return {
              ...p,
              avatarUrl: initial.avatarUrl,
              bannerUrl: initial.bannerUrl,
              breed: initial.breed,
            };
          }
          return p;
        });
      } catch {
        return INITIAL_PETS;
      }
    }
    return INITIAL_PETS;
  });

  const [selectedPetId, setSelectedPetId] = useState<string>('bori');

  // 2. Photos state with localStorage
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => {
    const saved = localStorage.getItem('pet_showcase_photos_v5');
    if (saved) {
      try {
        const parsed: GalleryPhoto[] = JSON.parse(saved);
        // If photos have older mismatched unsplash images, replace them with consistent breed photos
        const needsUpdate = parsed.some(
          (p) => p.imageUrl.includes('unsplash')
        );
        if (needsUpdate) {
          return INITIAL_GALLERY;
        }
        return parsed;
      } catch {
        return INITIAL_GALLERY;
      }
    }
    return INITIAL_GALLERY;
  });

  // 3. Guestbook state with localStorage
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>(() => {
    const saved = localStorage.getItem('pet_showcase_guestbook');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_GUESTBOOK;
      }
    }
    return INITIAL_GUESTBOOK;
  });

  // 4. Sound & UI States
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('pet_showcase_pets_v5', JSON.stringify(pets));
  }, [pets]);

  useEffect(() => {
    localStorage.setItem('pet_showcase_photos_v5', JSON.stringify(photos));
  }, [photos]);

  useEffect(() => {
    localStorage.setItem('pet_showcase_guestbook', JSON.stringify(guestbook));
  }, [guestbook]);

  const currentPet = pets.find((p) => p.id === selectedPetId) || pets[0];

  // Calculate total treats across all pets
  const totalTreats = pets.reduce((acc, p) => acc + p.totalTreatsReceived, 0);

  // Sound toggle
  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEffects.enabled = next;
    if (next) soundEffects.playPop();
  };

  // Give treat handler
  const handleGiveTreat = (treat: TreatItem) => {
    setPets((prev) =>
      prev.map((p) => {
        if (p.id === currentPet.id) {
          return {
            ...p,
            totalTreatsReceived: p.totalTreatsReceived + 1,
            happiness: Math.min(100, p.happiness + treat.happinessBonus),
          };
        }
        return p;
      })
    );
  };

  // Petting reward (click on avatar)
  const handlePetReward = () => {
    setPets((prev) =>
      prev.map((p) => {
        if (p.id === currentPet.id) {
          return {
            ...p,
            happiness: Math.min(100, p.happiness + 2),
          };
        }
        return p;
      })
    );
  };

  // Like photo
  const handleLikePhoto = (photoId: string) => {
    setPhotos((prev) =>
      prev.map((item) => {
        if (item.id === photoId) {
          return { ...item, likesCount: item.likesCount + 1 };
        }
        return item;
      })
    );
  };

  // Add photo
  const handleAddPhoto = (newPhoto: Omit<GalleryPhoto, 'id' | 'likesCount'>) => {
    const item: GalleryPhoto = {
      ...newPhoto,
      id: `photo_${Date.now()}`,
      likesCount: 1,
    };
    setPhotos((prev) => [item, ...prev]);
  };

  // Guestbook actions
  const handleAddGuestbookEntry = (entry: Omit<GuestbookEntry, 'id' | 'likes'>) => {
    const newEntry: GuestbookEntry = {
      ...entry,
      id: `gb_${Date.now()}`,
      likes: 0,
    };
    setGuestbook((prev) => [newEntry, ...prev]);
  };

  const handleLikeGuestbookEntry = (id: string) => {
    setGuestbook((prev) =>
      prev.map((e) => {
        if (e.id === id) {
          return { ...e, likes: e.likes + 1 };
        }
        return e;
      })
    );
  };

  // Save edited pet
  const handleSavePet = (updatedPet: PetProfileData) => {
    setPets((prev) => prev.map((p) => (p.id === updatedPet.id ? updatedPet : p)));
  };

  // Scroll to treat section smoothly
  const scrollToTreats = () => {
    document.getElementById('treat-station-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Copy share link
  const handleShare = () => {
    soundEffects.playPop();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#42332B] flex flex-col selection:bg-[#FCE7D2] selection:text-[#8C532E]">
      {/* Sticky Top Header */}
      <Header
        pets={pets}
        selectedPetId={selectedPetId}
        onSelectPet={setSelectedPetId}
        totalTreats={totalTreats}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenEditModal={() => setIsEditModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* 1. Pet Profile Showcase */}
        <PetProfile
          pet={currentPet}
          onOpenEditModal={() => setIsEditModalOpen(true)}
          onScrollToTreats={scrollToTreats}
          onPetClickReward={handlePetReward}
        />

        {/* 2. Interactive 'Give Treat' Station */}
        <TreatStation
          pet={currentPet}
          totalTreats={totalTreats}
          onGiveTreat={handleGiveTreat}
        />

        {/* 3. Daily Photo Gallery */}
        <PhotoGallery
          photos={photos}
          pet={currentPet}
          onLikePhoto={handleLikePhoto}
          onAddPhoto={handleAddPhoto}
        />

        {/* 4. Guestbook & Cheer Room */}
        <GuestbookSection
          entries={guestbook}
          pet={currentPet}
          onAddEntry={handleAddGuestbookEntry}
          onLikeEntry={handleLikeGuestbookEntry}
        />
      </main>

      {/* Floating Bottom Quick Action Bar */}
      <aside aria-label="빠른 조작 메뉴" className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        <button
          onClick={handleShare}
          className="px-3.5 py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-[#EBDCCF] text-[#6D5344] hover:text-[#38281F] text-xs font-bold shadow-md transition-all flex items-center gap-1.5 active:scale-95"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">링크 복사됨!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#E87A5D]" />
              <span>랜선 자랑 공유</span>
            </>
          )}
        </button>

        <button
          onClick={scrollToTop}
          aria-label="맨 위로 가기"
          className="w-10 h-10 rounded-full bg-[#38281F] hover:bg-[#251A14] text-white flex items-center justify-center shadow-md transition-all active:scale-95"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </aside>

      {/* Edit Pet Modal */}
      <PetEditModal
        isOpen={isEditModalOpen}
        pet={currentPet}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSavePet}
      />

      {/* Cozy Warm Footer */}
      <footer className="mt-12 border-t border-[#EBDCCF] bg-[#F4EDE4]/60 py-8 px-4 text-center">
        <div className="max-w-xl mx-auto space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-[#8C532E] text-sm font-bold">
            <span>🐾</span>
            <span>사랑스러운 우리 집 반려동물 랜선 자랑소</span>
            <span>🐾</span>
          </div>
          <p className="text-xs text-[#8C7B6F] leading-relaxed">
            모든 반려동물이 따뜻한 보금자리에서 사랑받으며 매일매일 맛있는 간식을 먹는 행복한 세상을 꿈꿉니다.
          </p>
          <p className="text-[11px] text-[#A69385] pt-1">
            © 2026 Online Pet Showcase · Powered by Cute Paw Energy
          </p>
        </div>
      </footer>
    </div>
  );
}
