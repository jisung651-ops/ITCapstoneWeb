import { ShoppingBag } from 'lucide-react';
import type { Pet } from '@/lib/types';
import { shopHref } from '@/lib/affiliate';

/** 반려인이 등록한 "우리 아이가 좋아하는 것" 쇼핑 목록 */
export function Wishlist({ pet, disclosure }: { pet: Pet; disclosure: string }) {
  return (
    <section aria-labelledby="wishlist-heading" className="bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8 shadow-xs">
      <div className="flex items-center gap-2 mb-1">
        <ShoppingBag className="w-4 h-4 text-[#E87A5D]" />
        <h2 id="wishlist-heading" className="text-lg sm:text-xl font-extrabold text-[#38281F]">
          {pet.name}의 위시리스트
        </h2>
      </div>
      <p className="text-xs text-[#7D6B5E] mb-4">{pet.name}(이)가 좋아하는 간식과 용품이에요. 눌러서 구경해 보세요!</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {pet.wishlist.map((item) => (
          <li key={item}>
            <a
              href={shopHref(item, { petId: pet.id, source: 'wishlist' })}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF5EE] border border-[#EFE5DA] hover:border-[#E87A5D] text-sm font-bold text-[#38281F]"
            >
              <span className="truncate">🎁 {item}</span>
              <span className="text-[11px] text-[#C4552E] whitespace-nowrap">보러 가기 →</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="text-[10px] text-[#A69385] mt-3">{disclosure}</p>
    </section>
  );
}
