// 크레딧 상점 상품 목록.
//
// 가격 기준(크레딧 수입): 레이스 1등 약 130, 하루 레이스 한도 400, 하루 교환 한도 300.
// 싼 것(80~150)은 한두 번 플레이로, 중간(200~250)은 하루 정도 모으면, 비싼 것(400~500)은 며칠 모아야 살 수 있게 잡았다.
// 이모지는 윈도우 기본 폰트에서도 보이도록 유니코드 11 이하만 쓴다.

export type ShopSlot = 'head' | 'back' | 'emote';

export interface ShopItem {
  id: string;
  slot: ShopSlot;
  name: string;
  emoji: string;
  price: number;
  desc: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  // 머리
  { id: 'head-ribbon', slot: 'head', name: '핑크 리본', emoji: '🎀', price: 100, desc: '머리 옆에 달랑달랑' },
  { id: 'head-cap', slot: 'head', name: '야구 모자', emoji: '🧢', price: 150, desc: '활동적인 산책 친구' },
  { id: 'head-cat', slot: 'head', name: '고양이 귀', emoji: '🐱', price: 200, desc: '쫑긋 세운 귀 머리띠' },
  { id: 'head-wizard', slot: 'head', name: '마법사 모자', emoji: '🧙', price: 250, desc: '별이 반짝이는 뾰족 모자' },
  { id: 'head-crown', slot: 'head', name: '황금 왕관', emoji: '👑', price: 400, desc: '펫파크의 왕과 여왕' },
  // 등
  { id: 'back-pack', slot: 'back', name: '책가방', emoji: '🎒', price: 150, desc: '간식을 가득 담아요' },
  { id: 'back-cape', slot: 'back', name: '빨간 망토', emoji: '🦸', price: 250, desc: '달릴 때 펄럭펄럭' },
  { id: 'back-wings', slot: 'back', name: '천사 날개', emoji: '👼', price: 500, desc: '살랑살랑 날갯짓' },
  // 이모티콘
  { id: 'emote-cool', slot: 'emote', name: '쿨', emoji: '😎', price: 80, desc: '멋쟁이 표정' },
  { id: 'emote-party', slot: 'emote', name: '파티', emoji: '🥳', price: 80, desc: '신나는 축하' },
  { id: 'emote-cry', slot: 'emote', name: '엉엉', emoji: '😭', price: 80, desc: '아쉬울 때' },
  { id: 'emote-fire', slot: 'emote', name: '불꽃', emoji: '🔥', price: 120, desc: '열정 폭발' },
  { id: 'emote-dance', slot: 'emote', name: '춤', emoji: '💃', price: 150, desc: '덩실덩실' },
  { id: 'emote-rainbow', slot: 'emote', name: '무지개', emoji: '🌈', price: 200, desc: '행복한 기분' },
  { id: 'emote-unicorn', slot: 'emote', name: '유니콘', emoji: '🦄', price: 250, desc: '특별한 반응' },
];

export const SHOP_BY_ID: Record<string, ShopItem> = Object.fromEntries(SHOP_ITEMS.map((i) => [i.id, i]));

export const SLOT_LABEL: Record<ShopSlot, string> = {
  head: '머리',
  back: '등',
  emote: '이모티콘',
};

export interface Outfit {
  head: string | null;
  back: string | null;
}
