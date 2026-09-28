// 보상형 광고로 받을 수 있는 프로필 프레임. id는 DB(pets.frame, user_items.item_id)에 저장된다.
export interface Frame {
  id: string;
  name: string;
  emoji: string;
  className: string;
}

export const FRAMES: Frame[] = [
  { id: 'sakura', name: '벚꽃 프레임', emoji: '🌸', className: 'ring-4 ring-pink-300 ring-offset-2' },
  { id: 'sunny', name: '햇살 프레임', emoji: '🌞', className: 'ring-4 ring-amber-300 ring-offset-2' },
  { id: 'mint', name: '민트 프레임', emoji: '🍃', className: 'ring-4 ring-emerald-300 ring-offset-2' },
  { id: 'sky', name: '하늘 프레임', emoji: '☁️', className: 'ring-4 ring-sky-300 ring-offset-2' },
  { id: 'royal', name: '왕관 프레임', emoji: '👑', className: 'ring-4 ring-violet-400 ring-offset-2' },
];

export function frameById(id: string | null | undefined) {
  return FRAMES.find((f) => f.id === id);
}
