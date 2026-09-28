import { weekIndex, weekStartKst } from './week';

export interface ChallengeTheme {
  hashtag: string;
  title: string;
  emoji: string;
  description: string;
}

// 매주 월요일(KST)에 다음 테마로 자동 교체된다. 순서를 바꾸면 지난 주차의 테마도 바뀌니 끝에만 추가할 것.
export const CHALLENGE_THEMES: ChallengeTheme[] = [
  { hashtag: '#꿀잠샷', title: '세상 모르고 자는 꿀잠샷', emoji: '😴', description: '가장 편한 자세로 잠든 순간을 보여주세요.' },
  { hashtag: '#간식앞대기', title: '간식 앞 초집중 모드', emoji: '🍖', description: '간식을 기다리는 반짝이는 눈빛을 담아주세요.' },
  { hashtag: '#산책자랑', title: '오늘의 산책 풍경', emoji: '🌳', description: '산책길, 창밖 구경, 바깥바람 쐬는 모습이면 모두 좋아요.' },
  { hashtag: '#혀낼름', title: '메롱! 혀 낼름 포착', emoji: '😛', description: '살짝 나온 혀끝을 포착한 사진을 올려주세요.' },
  { hashtag: '#최애장난감', title: '나의 최애 장난감', emoji: '🧸', description: '제일 좋아하는 장난감과 함께 찍은 사진을 보여주세요.' },
  { hashtag: '#발바닥젤리', title: '말랑 발바닥 젤리', emoji: '🐾', description: '분홍·까망 젤리가 잘 보이는 발바닥 사진!' },
];

export interface Challenge extends ChallengeTheme {
  week: string;
}

export function challengeForWeek(week: string): Challenge {
  const n = CHALLENGE_THEMES.length;
  const theme = CHALLENGE_THEMES[((weekIndex(week) % n) + n) % n];
  return { ...theme, week };
}

export function currentChallenge(now = new Date()) {
  return challengeForWeek(weekStartKst(now));
}
