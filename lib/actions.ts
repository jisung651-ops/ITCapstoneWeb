'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from './supabase/server';
import { mediaUrlPrefix } from './supabase/env';
import { getViewer } from './data';
import { FRAMES } from './frames';
import { weekStartKst } from './week';
import { PHOTO_CATEGORIES, type PetSpecies, type PhotoCategory } from './types';

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) throw new Error('로그인이 필요해요.');
  return viewer;
}

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function cleanList(value: unknown, maxItems: number, maxLen: number) {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => clean(v, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

// ─────────────────────────────────────────────
// 간식 / 쓰담 (비로그인 허용)
// ─────────────────────────────────────────────
export async function giveTreat(
  petId: string,
  special = false,
): Promise<ActionResult<{ total: number; today: number }>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('give_treat', { p_pet_id: petId, p_special: special }).single();
  if (error || !data) return fail('간식을 전달하지 못했어요. 잠시 후 다시 시도해 주세요.');
  const row = data as { total_treats: number; today_treats: number };
  return { ok: true, data: { total: row.total_treats, today: row.today_treats } };
}

export async function addPats(petId: string, count: number): Promise<ActionResult<number>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('add_pats', { p_pet_id: petId, p_count: Math.round(count) });
  if (error) return fail('쓰담쓰담을 기록하지 못했어요.');
  return { ok: true, data: data as number };
}

// ─────────────────────────────────────────────
// 좋아요
// ─────────────────────────────────────────────
export async function togglePhotoLike(photoId: string, like: boolean): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return fail('로그인하면 좋아요를 누를 수 있어요.');
  const supabase = await createClient();
  const { error } = like
    ? await supabase.from('photo_likes').upsert({ photo_id: photoId, user_id: viewer.id }, { ignoreDuplicates: true })
    : await supabase.from('photo_likes').delete().eq('photo_id', photoId).eq('user_id', viewer.id);
  if (error) return fail('좋아요를 반영하지 못했어요.');
  return { ok: true, data: undefined };
}

export async function toggleGuestbookLike(entryId: string, like: boolean): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return fail('로그인하면 응원에 공감할 수 있어요.');
  const supabase = await createClient();
  const { error } = like
    ? await supabase.from('guestbook_likes').upsert({ entry_id: entryId, user_id: viewer.id }, { ignoreDuplicates: true })
    : await supabase.from('guestbook_likes').delete().eq('entry_id', entryId).eq('user_id', viewer.id);
  if (error) return fail('공감을 반영하지 못했어요.');
  return { ok: true, data: undefined };
}

// ─────────────────────────────────────────────
// 방명록
// ─────────────────────────────────────────────
export async function addGuestbookEntry(input: {
  petId: string;
  slug: string;
  stamp: string;
  message: string;
  treatSent?: string | null;
}): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return fail('로그인하면 응원 메시지를 남길 수 있어요.');
  const message = clean(input.message, 100);
  if (!message) return fail('응원 메시지를 입력해 주세요.');

  const supabase = await createClient();
  const { error } = await supabase.from('guestbook').insert({
    pet_id: input.petId,
    author_id: viewer.id,
    author_name: viewer.nickname,
    stamp: clean(input.stamp, 8) || '🐾',
    message,
    treat_sent: clean(input.treatSent, 30) || null,
  });
  if (error) return fail('메시지를 남기지 못했어요.');
  revalidatePath(`/pet/${input.slug}`);
  return { ok: true, data: undefined };
}

export async function deleteGuestbookEntry(entryId: string, slug: string): Promise<ActionResult> {
  await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.from('guestbook').delete().eq('id', entryId);
  if (error) return fail('삭제하지 못했어요.');
  revalidatePath(`/pet/${slug}`);
  return { ok: true, data: undefined };
}

// ─────────────────────────────────────────────
// 반려동물 등록 / 수정 / 삭제
// ─────────────────────────────────────────────
export interface PetInput {
  slug: string;
  name: string;
  species: PetSpecies;
  breed: string;
  gender: '남아' | '여아';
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
  wishlist: string[];
  frame: string;
}

// /pet/new 등 고정 경로와 겹치는 주소
const RESERVED_SLUGS = ['new', 'edit'];

function normalizePet(input: PetInput, userId: string, ownedFrames: string[]) {
  const slug = clean(input.slug, 30).toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,29}$/.test(slug)) {
    return fail('주소는 영문 소문자, 숫자, 하이픈(-)으로 2~30자여야 해요.');
  }
  if (RESERVED_SLUGS.includes(slug)) return fail('사용할 수 없는 주소예요. 다른 주소를 입력해 주세요.');
  const name = clean(input.name, 20);
  if (!name) return fail('이름을 입력해 주세요.');
  if (input.species !== 'dog' && input.species !== 'cat') return fail('강아지/고양이를 골라 주세요.');

  const birthdate = /^\d{4}-\d{2}-\d{2}$/.test(input.birthdate) ? input.birthdate : null;

  // 업로드한 본인 사진이나 기본 이미지만 허용 (임의의 외부 URL 차단)
  const isAllowedImage = (url: string) => url === '' || url.startsWith(mediaUrlPrefix(userId)) || url.startsWith('/images/');
  const avatarUrl = clean(input.avatarUrl, 500);
  const bannerUrl = clean(input.bannerUrl, 500);
  if (!isAllowedImage(avatarUrl) || !isAllowedImage(bannerUrl)) return fail('사진은 직접 업로드해 주세요.');

  const frame = input.frame === 'none' || ownedFrames.includes(input.frame) ? input.frame : 'none';

  return {
    ok: true as const,
    data: {
      slug,
      name,
      species: input.species,
      breed: clean(input.breed, 40),
      gender: input.gender === '여아' ? '여아' : '남아',
      birthdate,
      weight: clean(input.weight, 10),
      mbti: clean(input.mbti, 20),
      quote: clean(input.quote, 80),
      bio: clean(input.bio, 500),
      guardian_note: clean(input.guardianNote, 150),
      avatar_url: avatarUrl,
      banner_url: bannerUrl,
      tags: cleanList(input.tags, 6, 15).map((t) => (t.startsWith('#') ? t : `#${t}`)),
      likes: cleanList(input.likes, 6, 40),
      dislikes: cleanList(input.dislikes, 6, 40),
      wishlist: cleanList(input.wishlist, 6, 30),
      frame,
    },
  };
}

async function ownedFrameIds(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from('user_items').select('item_id').eq('user_id', userId);
  return (data ?? []).map((r: { item_id: string }) => r.item_id);
}

export async function createPet(input: PetInput): Promise<ActionResult> {
  const viewer = await requireViewer();
  const parsed = normalizePet(input, viewer.id, await ownedFrameIds(viewer.id));
  if (!parsed.ok) return parsed;

  const supabase = await createClient();
  const { error } = await supabase.from('pets').insert({ ...parsed.data, owner_id: viewer.id });
  if (error) {
    if (error.code === '23505') return fail('이미 사용 중인 주소예요. 다른 주소를 입력해 주세요.');
    return fail('등록하지 못했어요. 입력값을 확인해 주세요.');
  }
  revalidatePath('/');
  redirect(`/pet/${parsed.data.slug}`);
}

export async function updatePet(petId: string, input: PetInput): Promise<ActionResult> {
  const viewer = await requireViewer();
  const parsed = normalizePet(input, viewer.id, await ownedFrameIds(viewer.id));
  if (!parsed.ok) return parsed;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('pets')
    .update(parsed.data)
    .eq('id', petId)
    .eq('owner_id', viewer.id)
    .select('slug');
  if (error) {
    if (error.code === '23505') return fail('이미 사용 중인 주소예요. 다른 주소를 입력해 주세요.');
    return fail('저장하지 못했어요. 입력값을 확인해 주세요.');
  }
  if (!data?.length) return fail('내 반려동물만 수정할 수 있어요.');
  revalidatePath('/', 'layout');
  redirect(`/pet/${parsed.data.slug}`);
}

export async function deletePet(petId: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.from('pets').delete().eq('id', petId).eq('owner_id', viewer.id);
  if (error) return fail('삭제하지 못했어요.');
  revalidatePath('/', 'layout');
  redirect('/my');
}

// ─────────────────────────────────────────────
// 추모 스토리
// ─────────────────────────────────────────────
export interface MemorialInput {
  name: string;
  species: string;
  avatarUrl: string;
  quote: string;
  bio: string;
  bornOn: string;
  passedOn: string;
  recipientEmail: string;
  frequency: 'monthly' | 'quarterly';
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function createMemorial(input: MemorialInput): Promise<ActionResult> {
  const viewer = await requireViewer();

  const name = clean(input.name, 20);
  if (!name) return fail('이름을 입력해 주세요.');

  const recipientEmail = clean(input.recipientEmail, 200).toLowerCase();
  if (!EMAIL_PATTERN.test(recipientEmail)) return fail('이메일 주소를 확인해 주세요.');

  const frequency = input.frequency === 'quarterly' ? 'quarterly' : 'monthly';
  const bornOn = /^\d{4}-\d{2}-\d{2}$/.test(input.bornOn) ? input.bornOn : null;
  const passedOn = /^\d{4}-\d{2}-\d{2}$/.test(input.passedOn) ? input.passedOn : null;

  const isAllowedImage = (url: string) => url === '' || url.startsWith(mediaUrlPrefix(viewer.id)) || url.startsWith('/images/');
  const avatarUrl = clean(input.avatarUrl, 500);
  if (!isAllowedImage(avatarUrl)) return fail('사진은 직접 업로드해 주세요.');

  const supabase = await createClient();
  const { error } = await supabase.from('memorials').insert({
    owner_id: viewer.id,
    name,
    species: clean(input.species, 20),
    avatar_url: avatarUrl,
    quote: clean(input.quote, 80),
    bio: clean(input.bio, 1000),
    born_on: bornOn,
    passed_on: passedOn,
    recipient_email: recipientEmail,
    frequency,
  });
  if (error) return fail('등록하지 못했어요. 입력값을 확인해 주세요.');
  revalidatePath('/memorial');
  redirect('/memorial');
}

export async function deleteMemorial(memorialId: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.from('memorials').delete().eq('id', memorialId).eq('owner_id', viewer.id);
  if (error) return fail('삭제하지 못했어요.');
  revalidatePath('/memorial');
  return { ok: true, data: undefined };
}

// ─────────────────────────────────────────────
// 사진
// ─────────────────────────────────────────────
export async function addPhoto(input: {
  petId: string;
  slug: string;
  title: string;
  imageUrl: string;
  category: PhotoCategory;
  caption: string;
  location: string;
  joinChallenge: boolean;
}): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return fail('로그인이 필요해요.');
  const title = clean(input.title, 40);
  if (!title) return fail('사진 제목을 입력해 주세요.');
  if (!input.imageUrl.startsWith(mediaUrlPrefix(viewer.id))) return fail('사진을 먼저 업로드해 주세요.');
  if (!PHOTO_CATEGORIES.includes(input.category)) return fail('카테고리를 골라 주세요.');

  const supabase = await createClient();
  const { error } = await supabase.from('photos').insert({
    pet_id: input.petId,
    owner_id: viewer.id,
    title,
    image_url: input.imageUrl,
    category: input.category,
    caption: clean(input.caption, 300),
    location: clean(input.location, 30),
    challenge_week: input.joinChallenge ? weekStartKst() : null,
  });
  if (error) return fail('사진을 등록하지 못했어요. 내 반려동물에만 사진을 올릴 수 있어요.');
  revalidatePath(`/pet/${input.slug}`);
  revalidatePath('/');
  return { ok: true, data: undefined };
}

export async function deletePhoto(photoId: string, slug: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.from('photos').delete().eq('id', photoId).eq('owner_id', viewer.id);
  if (error) return fail('삭제하지 못했어요.');
  revalidatePath(`/pet/${slug}`);
  return { ok: true, data: undefined };
}

// ─────────────────────────────────────────────
// 알림 / 프로필 / 보상
// ─────────────────────────────────────────────
export async function markNotificationsRead(): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) return;
  const supabase = await createClient();
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', viewer.id)
    .is('read_at', null);
  revalidatePath('/', 'layout');
}

export async function updateNickname(nickname: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const value = clean(nickname, 20);
  if (!value) return fail('닉네임을 입력해 주세요.');
  const supabase = await createClient();
  const { error } = await supabase.from('profiles').update({ nickname: value }).eq('id', viewer.id);
  if (error) return fail('닉네임을 바꾸지 못했어요.');
  revalidatePath('/', 'layout');
  return { ok: true, data: undefined };
}

/**
 * 보상형 광고 시청 보상으로 아직 없는 프레임을 하나 지급한다.
 * 주의: 지금은 광고가 임시(모의) 구현이라 서버가 시청 완료를 검증하지 못한다.
 * 실제 광고 네트워크를 붙이면 서버 측 보상 검증(SSV) 콜백에서 지급하도록 옮겨야 한다.
 */
export async function claimRewardFrame(): Promise<ActionResult<{ id: string; name: string; emoji: string } | null>> {
  const viewer = await getViewer();
  if (!viewer) return fail('로그인하면 꾸미기 아이템을 받을 수 있어요.');
  const owned = await ownedFrameIds(viewer.id);
  const candidates = FRAMES.filter((f) => !owned.includes(f.id));
  if (candidates.length === 0) return { ok: true, data: null };

  const frame = candidates[Math.floor(Math.random() * candidates.length)];
  const supabase = await createClient();
  const { error } = await supabase.from('user_items').insert({ user_id: viewer.id, item_id: frame.id });
  if (error) return fail('아이템을 지급하지 못했어요.');
  revalidatePath('/my');
  return { ok: true, data: { id: frame.id, name: frame.name, emoji: frame.emoji } };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/');
}
