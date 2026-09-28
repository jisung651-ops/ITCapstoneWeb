/** 로그인 후 돌아갈 경로. 외부 사이트로 튕기는 오픈 리다이렉트를 막기 위해 같은 사이트 경로만 허용한다. */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/';
  return next;
}
