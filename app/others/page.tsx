import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES, type GuideSpecies } from '@/lib/guides';

export const metadata: Metadata = {
  title: '나만의 반려동물 정보',
  description: '앵무새, 토끼 등 강아지·고양이 외 반려동물의 기본 케어 정보를 모았어요.',
};

const OTHER_SPECIES: { value: GuideSpecies; label: string; emoji: string }[] = [
  { value: 'parrot', label: '앵무새', emoji: '🦜' },
  { value: 'rabbit', label: '토끼', emoji: '🐰' },
  { value: 'other', label: '그 밖의 동물', emoji: '🐾' },
];

export default function OthersPage() {
  const guides = GUIDES.filter((g) => g.species === 'parrot' || g.species === 'rabbit' || g.species === 'other');

  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">🦜</span> 나만의 반려동물 정보
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-1">강아지·고양이 외 반려동물과 건강하게 함께하기 위한 기본 정보를 모았어요.</p>
      </header>
      {OTHER_SPECIES.map(({ value, label, emoji }) => {
        const items = guides.filter((g) => g.species === value);
        if (items.length === 0) return null;
        return (
          <section key={value}>
            <h2 className="font-hand text-2xl font-bold text-[#8C532E] mb-3">
              {emoji} {label}
            </h2>
            <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((g) => (
                <Link
                  key={g.slug}
                  href={`/guides/${g.slug}`}
                  className="hover-lift p-5 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
                >
                  <p className="emoji-react text-4xl mb-2 inline-block">{g.emoji}</p>
                  <p className="text-sm font-bold text-[#38281F] mb-1">{g.title}</p>
                  <p className="text-xs text-[#7D6B5E] leading-relaxed">{g.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {guides.length === 0 && (
        <p className="text-sm text-[#A69385]">앵무새, 토끼 등 다른 반려동물 정보도 차례로 준비하고 있어요.</p>
      )}
    </div>
  );
}
