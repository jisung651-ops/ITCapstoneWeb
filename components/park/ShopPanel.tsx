'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { SHOP_ITEMS, SLOT_LABEL, type ShopItem, type ShopSlot } from './shop';
import { buyItem, equipItem, useWallet } from './wallet';

const PANEL =
  'absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-[26rem] z-20 animate-fade-up rounded-3xl bg-white/95 backdrop-blur border border-[#EBDCCF] shadow-warm p-4 max-h-[75svh] overflow-y-auto';

const TABS: ShopSlot[] = ['head', 'back', 'emote'];

export function ShopPanel({ onClose, onBought }: { onClose: () => void; onBought: (item: ShopItem) => void }) {
  const wallet = useWallet();
  const [tab, setTab] = useState<ShopSlot>('head');
  const [message, setMessage] = useState<string | null>(null);

  const items = SHOP_ITEMS.filter((i) => i.slot === tab);

  const buy = (item: ShopItem) => {
    const r = buyItem(item.id);
    if (r.ok) {
      setMessage(null);
      onBought(item);
    } else if (r.reason === 'poor') {
      setMessage(`크레딧이 ${item.price - wallet.credits} 부족해요. 레이스를 완주하거나 조개·게를 교환해서 모아 보세요.`);
    }
  };

  return (
    <div className={PANEL}>
      <div className="flex items-start gap-3">
        <span className="text-4xl">🛍️</span>
        <div className="flex-1 min-w-0">
          <p className="font-hand text-2xl font-bold text-[#38281F] leading-tight">펫파크 상점</p>
          <p className="text-xs text-[#7D6B5E]">크레딧으로 복장과 이모티콘을 얻어요</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#FFF3D6] border border-[#F0DBA0] text-xs font-bold text-[#8C6A1F] tabular-nums whitespace-nowrap">
          💰 {wallet.credits}
        </span>
        <button type="button" onClick={onClose} aria-label="닫기" className="p-1.5 rounded-xl hover:bg-[#F5ECE1] text-[#7D6B5E]">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5 mt-3" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t);
              setMessage(null);
            }}
            className={`py-2 rounded-xl text-xs font-bold border ${
              tab === t ? 'bg-[#FFE9A8] border-[#E8B93A] text-[#38281F]' : 'bg-white border-[#EBDCCF] text-[#6D5344]'
            }`}
          >
            {SLOT_LABEL[t]}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
        {items.map((item) => {
          const owned = wallet.owned.includes(item.id);
          const worn = item.slot !== 'emote' && wallet.equipped[item.slot] === item.id;
          const affordable = wallet.credits >= item.price;
          return (
            <li
              key={item.id}
              className={`rounded-2xl border p-2.5 flex items-center gap-2.5 ${
                worn ? 'bg-[#FFF3D6] border-[#E8B93A]' : 'bg-[#FAF5EE] border-[#EFE5DA]'
              }`}
            >
              <span className="text-3xl w-10 text-center">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#38281F] leading-tight">{item.name}</p>
                <p className="text-[11px] text-[#7D6B5E] leading-snug mt-0.5">{item.desc}</p>
              </div>
              {owned ? (
                item.slot === 'emote' ? (
                  <span className="text-[11px] font-bold text-[#6FB86A] whitespace-nowrap">보유 중</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => equipItem(item.slot as Exclude<ShopSlot, 'emote'>, item.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                      worn ? 'bg-white border border-[#E8B93A] text-[#8C6A1F]' : 'bg-[#E87A5D] text-white'
                    }`}
                  >
                    {worn ? '벗기' : '입기'}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => buy(item)}
                  aria-label={`${item.name} ${item.price}크레딧에 구매`}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap tabular-nums ${
                    affordable ? 'bg-[#E87A5D] hover:bg-[#D9694B] text-white' : 'bg-[#EFE5DA] text-[#A69385]'
                  }`}
                >
                  💰 {item.price}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {message && <p className="mt-3 text-xs font-bold text-[#C4552E] leading-relaxed">{message}</p>}
      <p className="text-[11px] text-[#A69385] mt-3 leading-relaxed">
        복장은 사면 바로 입어요. 산 물건은 이 기기에 저장돼요. 이모티콘은 왼쪽 위 이모티콘 줄에 추가돼요.
      </p>
    </div>
  );
}
