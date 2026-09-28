export type PetSpecies = 'dog' | 'cat';

export interface PetProfileData {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  gender: '남아' | '여아';
  age: string;
  birthdate: string;
  weight: string;
  mbti: string;
  quote: string;
  bio: string;
  guardianNote: string;
  avatarUrl: string;
  bannerUrl: string;
  tags: string[];
  likes: string[];
  dislikes: string[];
  happiness: number;
  totalTreatsReceived: number;
}

export interface GalleryPhoto {
  id: string;
  petId: string;
  title: string;
  imageUrl: string;
  category: '산책' | '낮잠' | '먹방' | '애교' | '인생샷';
  date: string;
  caption: string;
  likesCount: number;
  location?: string;
}

export interface TreatItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  happinessBonus: number;
  soundType: 'pop' | 'bell' | 'chime' | 'sparkle';
  thankYouMessages: string[];
}

export interface GuestbookEntry {
  id: string;
  petId: string;
  author: string;
  avatarPaw: string;
  message: string;
  date: string;
  treatSent?: string;
  likes: number;
}
