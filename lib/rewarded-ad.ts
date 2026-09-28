// 보상형 광고 설정.
//
// 현재 상태: 광고 네트워크 계정이 없어 RewardedAdModal이 "광고 자리" 화면을 정해진 시간 동안 보여주는
// 임시(모의) 광고로 동작한다. 실제 수익은 발생하지 않는다.
//
// 실제 광고로 바꾸려면 Google Ad Manager 등에서 웹용 보상형 광고 단위를 만든 뒤
// RewardedAdModal의 모의 재생 부분을 해당 SDK 호출로 교체하고, 보상 지급은 서버 측 검증(SSV) 이후에 하도록 옮긴다.

export const REWARDED_AD = {
  /** 모의 광고 길이(초) */
  durationSeconds: 5,
  /** 브라우저당 하루 시청 가능 횟수 (모의 광고 남용 방지용 간단한 제한) */
  dailyLimit: 5,
  storageKey: 'rewarded_ad_views',
} as const;

export type RewardKind = 'special_treat' | 'frame';

export const REWARD_COPY: Record<RewardKind, { title: string; description: string }> = {
  special_treat: {
    title: '광고 보고 특별 간식 주기',
    description: '짧은 광고를 끝까지 보면 간식 3개 효과의 특별 케이크를 선물할 수 있어요.',
  },
  frame: {
    title: '광고 보고 꾸미기 아이템 받기',
    description: '짧은 광고를 끝까지 보면 프로필 사진 프레임을 하나 받을 수 있어요.',
  },
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function remainingViewsToday() {
  try {
    const raw = localStorage.getItem(REWARDED_AD.storageKey);
    const parsed = raw ? (JSON.parse(raw) as { day: string; count: number }) : null;
    const used = parsed?.day === todayKey() ? parsed.count : 0;
    return Math.max(0, REWARDED_AD.dailyLimit - used);
  } catch {
    return REWARDED_AD.dailyLimit;
  }
}

export function recordView() {
  try {
    const used = REWARDED_AD.dailyLimit - remainingViewsToday();
    localStorage.setItem(REWARDED_AD.storageKey, JSON.stringify({ day: todayKey(), count: used + 1 }));
  } catch {
    // 저장소를 못 쓰는 환경(시크릿 모드 등)에서는 제한 없이 동작
  }
}
