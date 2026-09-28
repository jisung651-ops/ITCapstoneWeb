// 날짜 계산은 모두 한국 시간(KST, UTC+9) 기준이다. 서버 리전과 무관하게 같은 결과를 내도록 UTC 연산만 쓴다.
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function kstNow(now = new Date()) {
  return new Date(now.getTime() + KST_OFFSET_MS);
}

function toDateString(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** 오늘 날짜 (YYYY-MM-DD, KST) */
export function todayKst(now = new Date()) {
  return toDateString(kstNow(now));
}

/** 이번 주 월요일 (YYYY-MM-DD, KST) */
export function weekStartKst(now = new Date()) {
  const d = kstNow(now);
  const daysSinceMonday = (d.getUTCDay() + 6) % 7;
  return toDateString(new Date(d.getTime() - daysSinceMonday * DAY_MS));
}

/** KST 날짜 문자열의 자정을 UTC 시각(ISO)으로 */
export function kstMidnightIso(date: string) {
  return new Date(new Date(`${date}T00:00:00Z`).getTime() - KST_OFFSET_MS).toISOString();
}

export function addDays(date: string, days: number) {
  return toDateString(new Date(new Date(`${date}T00:00:00Z`).getTime() + days * DAY_MS));
}

/** 1970-01-05(월)부터 몇 번째 주인지. 챌린지 테마 순환에 쓴다. */
export function weekIndex(weekStart: string) {
  const epochMonday = Date.UTC(1970, 0, 5);
  return Math.round((new Date(`${weekStart}T00:00:00Z`).getTime() - epochMonday) / (7 * DAY_MS));
}

export function isWeekStart(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.getUTCDay() === 1 && toDateString(d) === value;
}

export function formatKoreanDate(iso: string) {
  const d = kstNow(new Date(iso));
  return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function timeAgo(iso: string, now = new Date()) {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return '방금 전';
  if (min < 60) return `${min}분 전`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}일 전`;
  return formatKoreanDate(iso);
}

/** 생일로 "2살 4개월" 같은 나이 문자열 */
export function ageFromBirthdate(birthdate: string | null, now = new Date()) {
  if (!birthdate) return '';
  const b = new Date(`${birthdate}T00:00:00Z`);
  const t = kstNow(now);
  let months = (t.getUTCFullYear() - b.getUTCFullYear()) * 12 + (t.getUTCMonth() - b.getUTCMonth());
  if (t.getUTCDate() < b.getUTCDate()) months -= 1;
  if (months < 0) return '';
  if (months < 12) return `${months}개월`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest ? `${years}살 ${rest}개월` : `${years}살`;
}
