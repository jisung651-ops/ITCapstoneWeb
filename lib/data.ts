import 'server-only';
import { cache } from 'react';
import { createClient } from './supabase/server';
import { isSupabaseConfigured } from './supabase/env';
import { kstMidnightIso, todayKst, weekStartKst } from './week';
import type {
  GuestbookEntry,
  Memorial,
  Notification,
  Pet,
  PetSpecies,
  PetSummary,
  Photo,
  PhotoWithPet,
  Viewer,
} from './types';

const PET_SUMMARY = 'id, slug, name, species, breed, avatar_url, frame, treat_count, pat_count';
const PHOTO_WITH_PET = '*, pet:pets!inner(slug, name, species, breed, avatar_url)';

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase.from('profiles').select('nickname').eq('id', userId).maybeSingle();
  return { id: userId, nickname: profile?.nickname ?? '랜선 집사' };
});

export const getUnreadCount = cache(async (userId: string) => {
  const supabase = await createClient();
  const { count } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .is('read_at', null);
  return count ?? 0;
});

export const getPetBySlug = cache(async (slug: string): Promise<Pet | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.from('pets').select('*').eq('slug', slug).maybeSingle();
  return data;
});

export async function getPetPageData(pet: Pet, viewer: Viewer | null) {
  const supabase = await createClient();
  const [photos, guestbook, today] = await Promise.all([
    supabase.from('photos').select('*').eq('pet_id', pet.id).order('created_at', { ascending: false }).limit(60),
    supabase.from('guestbook').select('*').eq('pet_id', pet.id).order('created_at', { ascending: false }).limit(50),
    supabase.from('pet_daily_stats').select('treats, pats').eq('pet_id', pet.id).eq('day', todayKst()).maybeSingle(),
  ]);

  const photoList: Photo[] = photos.data ?? [];
  const entries: GuestbookEntry[] = guestbook.data ?? [];

  let likedPhotoIds: string[] = [];
  let likedEntryIds: string[] = [];
  if (viewer) {
    const [pl, gl] = await Promise.all([
      photoList.length
        ? supabase.from('photo_likes').select('photo_id').eq('user_id', viewer.id).in('photo_id', photoList.map((p) => p.id))
        : Promise.resolve({ data: [] as { photo_id: string }[] }),
      entries.length
        ? supabase.from('guestbook_likes').select('entry_id').eq('user_id', viewer.id).in('entry_id', entries.map((e) => e.id))
        : Promise.resolve({ data: [] as { entry_id: string }[] }),
    ]);
    likedPhotoIds = (pl.data ?? []).map((r) => r.photo_id);
    likedEntryIds = (gl.data ?? []).map((r) => r.entry_id);
  }

  return {
    photos: photoList,
    guestbook: entries,
    todayTreats: today.data?.treats ?? 0,
    todayPats: today.data?.pats ?? 0,
    likedPhotoIds,
    likedEntryIds,
  };
}

async function petsByRanking(rows: { pet_id: string; score: number }[] | null) {
  if (!rows?.length) return [];
  const supabase = await createClient();
  const { data } = await supabase.from('pets').select(PET_SUMMARY).in('id', rows.map((r) => r.pet_id));
  const byId = new Map((data ?? []).map((p: PetSummary) => [p.id, p]));
  return rows.flatMap((r) => {
    const pet = byId.get(r.pet_id);
    return pet ? [{ pet, score: Number(r.score) }] : [];
  });
}

export interface FeedFilter {
  species?: PetSpecies;
  breed?: string;
}

export async function getFeed(filter: FeedFilter) {
  const supabase = await createClient();

  let photoQuery = supabase.from('photos').select(PHOTO_WITH_PET).order('created_at', { ascending: false }).limit(24);
  let petQuery = supabase.from('pets').select(PET_SUMMARY).order('created_at', { ascending: false }).limit(12);
  if (filter.species) {
    photoQuery = photoQuery.eq('pet.species', filter.species);
    petQuery = petQuery.eq('species', filter.species);
  }
  if (filter.breed) {
    const pattern = `%${filter.breed.replace(/[%_]/g, '')}%`;
    photoQuery = photoQuery.ilike('pet.breed', pattern);
    petQuery = petQuery.ilike('breed', pattern);
  }

  const [popular, photos, pets] = await Promise.all([
    supabase.rpc('pet_ranking', { p_since: todayKst(), p_metric: 'total', p_limit: 6 }),
    photoQuery,
    petQuery,
  ]);

  let popularToday = await petsByRanking(popular.data);
  if (popularToday.length === 0) {
    // 오늘 활동이 아직 없으면 누적 간식 순으로 대신 보여준다
    const { data } = await supabase.from('pets').select(PET_SUMMARY).order('treat_count', { ascending: false }).limit(6);
    popularToday = (data ?? []).map((pet: PetSummary) => ({ pet, score: 0 }));
  }

  return {
    popularToday,
    photos: (photos.data ?? []) as PhotoWithPet[],
    pets: (pets.data ?? []) as PetSummary[],
  };
}

export async function getWeeklyRankings() {
  const supabase = await createClient();
  const since = weekStartKst();
  const [treats, pats, photoRank] = await Promise.all([
    supabase.rpc('pet_ranking', { p_since: since, p_metric: 'treats', p_limit: 10 }),
    supabase.rpc('pet_ranking', { p_since: since, p_metric: 'pats', p_limit: 10 }),
    supabase.rpc('photo_ranking', { p_since: kstMidnightIso(since), p_limit: 9 }),
  ]);

  let topPhotos: { photo: PhotoWithPet; score: number }[] = [];
  const photoRows: { photo_id: string; score: number }[] = photoRank.data ?? [];
  if (photoRows.length) {
    const { data } = await supabase.from('photos').select(PHOTO_WITH_PET).in('id', photoRows.map((r) => r.photo_id));
    const byId = new Map(((data ?? []) as PhotoWithPet[]).map((p) => [p.id, p]));
    topPhotos = photoRows.flatMap((r) => {
      const photo = byId.get(r.photo_id);
      return photo ? [{ photo, score: Number(r.score) }] : [];
    });
  }

  return {
    since,
    treats: await petsByRanking(treats.data),
    pats: await petsByRanking(pats.data),
    photos: topPhotos,
  };
}

export async function getChallengePhotos(week: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('photos')
    .select(PHOTO_WITH_PET)
    .eq('challenge_week', week)
    .order('like_count', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(60);
  return (data ?? []) as PhotoWithPet[];
}

/** 참여 사진이 있는 지난 챌린지 주차 목록 (최신순) */
export async function getPastChallengeWeeks(before: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('photos')
    .select('challenge_week')
    .lt('challenge_week', before)
    .order('challenge_week', { ascending: false })
    .limit(200);
  return [...new Set((data ?? []).map((r: { challenge_week: string }) => r.challenge_week))].slice(0, 12);
}

export async function getMyPets(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('pets')
    .select(PET_SUMMARY)
    .eq('owner_id', userId)
    .order('created_at', { ascending: true });
  return (data ?? []) as PetSummary[];
}

export async function getMyItems(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from('user_items').select('item_id').eq('user_id', userId);
  return (data ?? []).map((r: { item_id: string }) => r.item_id);
}

export async function getMyMemorials(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('memorials')
    .select('*')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });
  return (data ?? []) as Memorial[];
}

export async function getNotifications(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('notifications')
    .select('id, pet_id, type, count, actor_name, message, read_at, updated_at, pet:pets(slug, name)')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(50);
  return (data ?? []) as unknown as Notification[];
}

export async function getAllPetSlugs() {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase.from('pets').select('slug, created_at').limit(5000);
  return (data ?? []) as { slug: string; created_at: string }[];
}

/** 펫파크에 세울 동물들. 인기 순으로 최대 24마리만 보여 준다. */
export async function getParkPets() {
  if (!isSupabaseConfigured) return [] as PetSummary[];
  const supabase = await createClient();
  const { data } = await supabase
    .from('pets')
    .select(PET_SUMMARY)
    .neq('avatar_url', '')
    .order('treat_count', { ascending: false })
    .limit(24);
  return (data ?? []) as PetSummary[];
}
