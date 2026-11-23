export type PetSpecies = 'dog' | 'cat';
export type PhotoCategory = '산책' | '낮잠' | '먹방' | '애교' | '인생샷';

export const PHOTO_CATEGORIES: PhotoCategory[] = ['산책', '낮잠', '먹방', '애교', '인생샷'];

export interface Pet {
  id: string;
  owner_id: string | null;
  slug: string;
  name: string;
  species: PetSpecies;
  breed: string;
  gender: '남아' | '여아';
  birthdate: string | null;
  weight: string;
  mbti: string;
  quote: string;
  bio: string;
  guardian_note: string;
  avatar_url: string;
  banner_url: string;
  tags: string[];
  likes: string[];
  dislikes: string[];
  wishlist: string[];
  frame: string;
  treat_count: number;
  pat_count: number;
  created_at: string;
}

export type PetSummary = Pick<
  Pet,
  'id' | 'slug' | 'name' | 'species' | 'breed' | 'avatar_url' | 'frame' | 'treat_count' | 'pat_count'
>;

export interface Photo {
  id: string;
  pet_id: string;
  owner_id: string | null;
  title: string;
  image_url: string;
  category: PhotoCategory;
  caption: string;
  location: string;
  challenge_week: string | null;
  like_count: number;
  created_at: string;
}

export interface PhotoWithPet extends Photo {
  pet: Pick<Pet, 'slug' | 'name' | 'species' | 'breed' | 'avatar_url'>;
}

export interface GuestbookEntry {
  id: string;
  pet_id: string;
  author_id: string | null;
  author_name: string;
  stamp: string;
  message: string;
  treat_sent: string | null;
  like_count: number;
  created_at: string;
}

export interface Notification {
  id: string;
  pet_id: string | null;
  type: 'treat' | 'guestbook';
  count: number;
  actor_name: string | null;
  message: string | null;
  read_at: string | null;
  updated_at: string;
  pet: Pick<Pet, 'slug' | 'name'> | null;
}

export interface Viewer {
  id: string;
  nickname: string;
}

export type MemorialFrequency = 'monthly' | 'quarterly';

export interface Memorial {
  id: string;
  owner_id: string;
  name: string;
  species: string;
  avatar_url: string;
  quote: string;
  bio: string;
  born_on: string | null;
  passed_on: string | null;
  recipient_email: string;
  frequency: MemorialFrequency;
  last_sent_at: string | null;
  unsubscribed_at: string | null;
  created_at: string;
}
