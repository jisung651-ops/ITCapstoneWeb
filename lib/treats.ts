import type { PetSpecies } from './types';

export interface TreatItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  happinessBonus: number;
  soundType: 'pop' | 'chime' | 'sparkle' | 'purr';
  /** "실제로 사주기" 쇼핑 링크 검색어 */
  shopQuery: string;
  thankYouMessages: string[];
}

export const TREAT_MENU: Record<PetSpecies, TreatItem[]> = {
  dog: [
    {
      id: 'bone_biscuit',
      name: '바삭 뼈다귀 비스킷',
      emoji: '🦴',
      description: '고소하고 바삭바삭한 뼈다귀 쿠키!',
      happinessBonus: 8,
      soundType: 'pop',
      shopQuery: '강아지 뼈다귀 비스킷',
      thankYouMessages: [
        '와아! 꼬리가 저절로 살랑살랑 흔들려요! 멍멍 🦴',
        '바삭바삭 소리까지 맛있다 멍! 랜선 집사님 사랑해요!',
        '한 입에 쏙! 오늘 하루 중 제일 행복하다 멍!',
      ],
    },
    {
      id: 'sweet_potato',
      name: '달콤 촉촉 꿀고구마',
      emoji: '🍠',
      description: '자다가도 벌떡 일어나는 최애 특식!',
      happinessBonus: 15,
      soundType: 'sparkle',
      shopQuery: '강아지 고구마 말랭이',
      thankYouMessages: [
        '헉! 꿀고구마다!! 감동이다 멍! 🍠✨',
        '옴뇸뇸! 달콤함 폭발! 랜선 이모 삼촌 복 많이 받으세요!',
        '입가에 고구마 묻히고 헤헤 웃는 중! 최고다 멍!',
      ],
    },
    {
      id: 'cheese_cube',
      name: '댕댕 락토프리 치즈큐브',
      emoji: '🧀',
      description: '진한 풍미와 부드러운 식감의 간식',
      happinessBonus: 12,
      soundType: 'chime',
      shopQuery: '강아지 락토프리 치즈 간식',
      thankYouMessages: [
        '치즈 냄새 맡고 얌전히 엎드려 기다렸어요! 🧀',
        '말랑말랑 치즈 덕분에 행복지수 급상승! 멍멍!',
        '코 킁킁! 너무 맛있어서 눈이 땡그래졌어요!',
      ],
    },
    {
      id: 'beef_jerky',
      name: '한우 안심 육포',
      emoji: '🥩',
      description: '쫄깃쫄깃 명품 수제 간식',
      happinessBonus: 20,
      soundType: 'sparkle',
      shopQuery: '강아지 한우 육포',
      thankYouMessages: [
        '고기고기 대잔치! 두 손으로 꼬옥 쥐고 씹는 중 🥩🐾',
        '세상에 한우 육포라니! 오늘 제 생일인가요?! 멍!',
        '기분 좋아서 제자리에서 뱅글뱅글 춤췄어요!',
      ],
    },
  ],
  cat: [
    {
      id: 'churu_tuna',
      name: '마법의 참치 츄르',
      emoji: '🐟',
      description: '냥이들의 소울푸드! 짜먹는 간식',
      happinessBonus: 15,
      soundType: 'sparkle',
      shopQuery: '고양이 참치 츄르',
      thankYouMessages: [
        '골골골골... 참치 츄르는 거부할 수 없다냥! 🐟💕',
        '혓바닥 낼름낼름! 랜선 집사님은 역시 뭘 좀 아신다냥!',
        '포장지까지 다 핥아먹을 뻔했다냥!',
      ],
    },
    {
      id: 'catnip_ball',
      name: '유기농 캣닢 볼',
      emoji: '🌿',
      description: '기분 업! 스트레스 해소 1등 공신',
      happinessBonus: 10,
      soundType: 'pop',
      shopQuery: '고양이 캣닢 볼',
      thankYouMessages: [
        '냥냥! 볼에 슥슥 비비며 뒹굴뒹굴 중이다냥 🌿',
        '몸이 나른나른 행복해진다냥~ 골골송 볼륨 최대로!',
        '기분 좋아져서 허공에 꾹꾹이 시전 중이다냥!',
      ],
    },
    {
      id: 'salmon_treat',
      name: '동결건조 연어 트릿',
      emoji: '🍣',
      description: '결이 살아있는 바삭 큐브',
      happinessBonus: 18,
      soundType: 'chime',
      shopQuery: '고양이 동결건조 연어',
      thankYouMessages: [
        '바삭바삭! 고소한 연어의 풍미라냥! 🍣',
        '앞발로 콕 찍어서 소중하게 아껴먹었다냥!',
        '랜선 집사에게 뺨 부비부비 특급 애교를 하사한다냥!',
      ],
    },
    {
      id: 'canned_feast',
      name: '닭가슴살 캔',
      emoji: '🥫',
      description: '육즙 가득! 촉촉한 만찬',
      happinessBonus: 22,
      soundType: 'sparkle',
      shopQuery: '고양이 닭가슴살 캔',
      thankYouMessages: [
        '캔 뚜껑 딸깍 소리부터 심장이 뛰었다냥! 🥫',
        '코 박고 순식간에 완뽕! 배가 빵빵해졌다냥~',
        '오늘의 은혜는 꿈속에서 쥐돌이 잡아서 갚겠다냥!',
      ],
    },
  ],
};

/** 보상형 광고 시청 후에만 줄 수 있는 특별 간식. 간식 3개로 집계된다. */
export const SPECIAL_TREAT: Record<PetSpecies, TreatItem> = {
  dog: {
    id: 'special_cake',
    name: '특별 멍멍 케이크',
    emoji: '🎂',
    description: '광고 시청 보상! 간식 3개 효과',
    happinessBonus: 30,
    soundType: 'sparkle',
    shopQuery: '강아지 케이크',
    thankYouMessages: ['케이크라니!! 오늘은 최고의 날이다 멍! 🎂✨', '평생 잊지 못할 맛이다 멍! 고마워요!'],
  },
  cat: {
    id: 'special_cake',
    name: '특별 냥냥 케이크',
    emoji: '🎂',
    description: '광고 시청 보상! 간식 3개 효과',
    happinessBonus: 30,
    soundType: 'sparkle',
    shopQuery: '고양이 케이크',
    thankYouMessages: ['케이크를 하사하다니... 인정한다냥! 🎂✨', '골골송 3절까지 불러주겠다냥!'],
  },
};
