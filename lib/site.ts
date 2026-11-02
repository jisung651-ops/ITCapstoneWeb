export const SITE_NAME = '우리 집 반려동물 랜선 자랑';
export const SITE_DESCRIPTION =
  '강아지·고양이·나만의 반려동물까지, 건강·영양·품종 정보를 한곳에서 찾아보는 반려동물 케어 대백과. 커뮤니티에서 우리 아이를 자랑하고 응원도 받아보세요.';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
