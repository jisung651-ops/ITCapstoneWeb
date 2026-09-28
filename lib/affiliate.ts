// 제휴(쿠팡 파트너스 등) 링크를 한곳에서 만든다. 모든 쇼핑 링크는 /go 를 거쳐 클릭이 기록되고 여기서 최종 URL이 결정된다.
//
// 현재 상태: 제휴 계정이 없어 수수료 없는 일반 쿠팡 검색 결과로 연결된다(임시 링크).
// 제휴 승인 후 AFFILIATE_URL_TEMPLATE 환경변수에 템플릿을 넣으면 코드 수정 없이 전환된다.
//   {query} → URL 인코딩된 검색어, {url} → URL 인코딩된 쿠팡 검색 URL

const AFFILIATE_TEMPLATE = process.env.AFFILIATE_URL_TEMPLATE ?? '';
const isAffiliateActive = AFFILIATE_TEMPLATE.length > 0;

/** 쿠팡 파트너스 약관상 제휴 링크 옆에 반드시 표시해야 하는 문구 */
export const AFFILIATE_DISCLOSURE = isAffiliateActive
  ? '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
  : '쇼핑 링크는 외부 쇼핑몰(쿠팡) 검색 결과로 연결됩니다.';

function plainSearchUrl(query: string) {
  return `https://www.coupang.com/np/search?q=${encodeURIComponent(query)}`;
}

export function resolveShopUrl(query: string) {
  if (!isAffiliateActive) return plainSearchUrl(query);
  return AFFILIATE_TEMPLATE.replaceAll('{query}', encodeURIComponent(query)).replaceAll(
    '{url}',
    encodeURIComponent(plainSearchUrl(query)),
  );
}

/** 페이지에 넣는 링크. 실제 이동은 /go 라우트가 처리한다. */
export function shopHref(query: string, opts: { petId?: string; source: string }) {
  const params = new URLSearchParams({ q: query, src: opts.source });
  if (opts.petId) params.set('pet', opts.petId);
  return `/go?${params.toString()}`;
}
