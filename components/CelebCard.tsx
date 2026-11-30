import Link from 'next/link';
import type { CelebPet } from '@/lib/celebs';

/** 셀럽 펫 카드. 사진 대신 이모지·색 카드로 보여준다(사진은 상세 페이지의 공식 게시물 임베드로). */
export function CelebCard({ celeb, compact = false }: { celeb: CelebPet; compact?: boolean }) {
  return (
    <Link
      href={`/celeb/${celeb.slug}`}
      className="hover-lift group block rounded-3xl border border-[#EBDCCF] hover:border-[#E8C7AE] bg-white overflow-hidden"
    >
      <div
        className={`relative flex items-center justify-center ${compact ? 'h-24' : 'h-36'}`}
        style={{ backgroundColor: celeb.tint }}
      >
        <span className={`emoji-react inline-block ${compact ? 'text-4xl' : 'text-6xl'}`}>{celeb.emoji}</span>
        {celeb.inMemory && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-[#6D5344]">
            🌈 기억하는 친구
          </span>
        )}
        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-[#8C532E]">
          {celeb.celebRole}
        </span>
      </div>
      <div className={compact ? 'p-3' : 'p-5'}>
        <p className="text-[11px] font-bold text-[#A69385]">{celeb.celebName}의 반려{celeb.species === 'dog' ? '견' : '묘'}</p>
        <p className={`font-extrabold text-[#38281F] ${compact ? 'text-sm' : 'text-lg'}`}>{celeb.petName}</p>
        <p className="text-[11px] font-bold text-[#8C532E] mt-0.5">{celeb.breedLabel}</p>
        {!compact && <p className="text-xs text-[#7D6B5E] mt-2 leading-relaxed line-clamp-2">{celeb.intro}</p>}
      </div>
    </Link>
  );
}
