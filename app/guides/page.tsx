import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/lib/guides';

export const metadata: Metadata = {
  title: '반려생활 정보',
  description: '강아지·고양이 예방접종 일정, 하루 적정 칼로리 계산, 위험한 음식, 품종별 특징까지 반려생활에 꼭 필요한 정보를 모았어요.',
};

const CATEGORY_ORDER = ['건강', '영양', '품종', '미용', '용품', '훈련', '기초 케어'] as const;

export default function GuidesPage() {
  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">📚</span> 반려생활 정보
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-1">우리 아이와 건강하게 오래 함께하기 위한 기본 정보를 모았어요.</p>
      </header>
      {CATEGORY_ORDER.map((category) => (
        <section key={category}>
          <h2 className="font-hand text-2xl font-bold text-[#8C532E] mb-3">{category}</h2>
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {GUIDES.filter((g) => g.category === category).map((g) => (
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
      ))}
    </div>
  );
}
