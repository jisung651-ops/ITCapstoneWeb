// 가이드 글에 붙는 외부 영상/게시물 링크. 특정 영상·게시물을 지정하지 않고
// 항상 검색/해시태그 결과로 연결해서, 끊기거나 부적절한 콘텐츠를 직접 추천하는 위험을 피한다.

export const MEDIA_DISCLOSURE = '유튜브·인스타그램 검색 결과로 연결되며, 노출되는 영상·게시물은 직접 검수하지 않았어요.';

export function youtubeSearchHref(query: string) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function instagramTagHref(tag: string) {
  return `https://www.instagram.com/explore/tags/${encodeURIComponent(tag.replace(/\s+/g, ''))}/`;
}
