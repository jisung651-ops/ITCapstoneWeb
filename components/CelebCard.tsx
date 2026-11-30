import Link from 'next/link';
import { instagramEmbedSrc, type CelebPet } from '@/lib/celebs';

// 공식 임베드의 머리(계정 이름 줄) 높이. 이 높이 + 정사각형 사진까지만 보이게 자르고,
// 아래의 좋아요·캡션 줄은 가린다. 계정 이름 줄은 출처 표시라서 절대 가리지 않는다.
const EMBED_HEADER_PX = 56;

/**
 * 셀럽 펫 카드.
 * - photo(기본): 첫 번째 공식 게시물 임베드를 "계정 줄 + 사진"까지만 보여준다. 게시물이 없으면 이모지 카드.
 * - compact: 이모지만 있는 작은 카드(품종 상세·관련 목록용).
 */
export function CelebCard({ celeb, compact = false }: { celeb: CelebPet; compact?: boolean }) {
  const embed = !compact && celeb.instagramPosts[0] ? instagramEmbedSrc(celeb.instagramPosts[0]) : null;
  const href = `/celeb/${celeb.slug}`;

  return (
    <div className="hover-lift group rounded-3xl border border-[#EBDCCF] hover:border-[#E8C7AE] bg-white overflow-hidden">
      {embed ? (
        <div className="relative @container bg-[#FAF5EE]">
          <div className="overflow-hidden" style={{ height: `calc(100cqw + ${EMBED_HEADER_PX}px)` }}>
            <iframe
              src={embed}
              title={`${celeb.celebName}의 공식 인스타그램 게시물`}
              loading="lazy"
              scrolling="no"
              className="block w-full border-0"
              style={{ height: `calc(125cqw + ${EMBED_HEADER_PX + 260}px)` }}
            />
          </div>
          {celeb.inMemory && <MemoryBadge className="absolute bottom-3 left-3" />}
        </div>
      ) : (
        <Link
          href={href}
          className={`relative flex items-center justify-center ${compact ? 'h-24' : 'h-36'}`}
          style={{ backgroundColor: celeb.tint }}
        >
          <span className={`emoji-react inline-block ${compact ? 'text-4xl' : 'text-6xl'}`}>{celeb.emoji}</span>
          {celeb.inMemory && <MemoryBadge className="absolute top-3 left-3" />}
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-[#8C532E]">
            {celeb.celebRole}
          </span>
        </Link>
      )}

      <Link href={href} className={`block ${compact ? 'p-3' : 'p-5'}`}>
        <p className="text-[11px] font-bold text-[#A69385]">
          {embed && <span className="text-[#8C532E]">{celeb.celebRole} · </span>}
          {celeb.celebName}의 반려{celeb.species === 'dog' ? '견' : '묘'}
        </p>
        <p className={`font-extrabold text-[#38281F] ${compact ? 'text-sm' : 'text-lg'}`}>{celeb.petName}</p>
        <p className="text-[11px] font-bold text-[#8C532E] mt-0.5">{celeb.breedLabel}</p>
        {!compact && (
          <p className="text-xs font-bold text-[#C4552E] mt-2 group-hover:underline">자세히 보기 →</p>
        )}
      </Link>
    </div>
  );
}

function MemoryBadge({ className }: { className: string }) {
  return (
    <span className={`${className} px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-[#6D5344] shadow-sm`}>
      🌈 기억하는 친구
    </span>
  );
}
