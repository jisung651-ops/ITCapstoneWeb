export const SITE_NAME = '우리 집 반려동물 랜선 자랑';
export const SITE_DESCRIPTION =
  '우리 아이 프로필과 일상 사진을 올리고, 랜선 집사들에게 간식과 응원을 받아보세요. 주간 챌린지와 랭킹, 반려생활 정보까지.';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
