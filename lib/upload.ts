'use client';

import { createClient } from './supabase/client';
import { MEDIA_BUCKET } from './supabase/env';

const MAX_SIDE = 1600;
const MAX_INPUT_BYTES = 20 * 1024 * 1024;

/** 휴대폰 원본 사진(수 MB)을 긴 변 1600px JPEG로 줄여 모바일 로딩과 저장 용량을 아낀다. */
async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('이미지를 처리할 수 없어요.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('이미지를 변환하지 못했어요.'))), 'image/jpeg', 0.85);
  });
}

/** 로그인한 사용자 폴더에 사진을 올리고 공개 URL을 돌려준다. */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('이미지 파일만 올릴 수 있어요.');
  if (file.size > MAX_INPUT_BYTES) throw new Error('20MB 이하 사진만 올릴 수 있어요.');

  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('로그인이 필요해요.');

  const blob = await resizeImage(file);
  const path = `${auth.user.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
  });
  if (error) throw new Error('사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.');

  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
