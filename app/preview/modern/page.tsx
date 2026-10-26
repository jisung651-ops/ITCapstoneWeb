import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/lib/guides';

// 디자인 비교용 임시 페이지. 검색 노출 대상이 아니다.
export const metadata: Metadata = {
  title: '디자인 미리보기 — 모던',
  robots: { index: false, follow: false },
};

const CATEGORIES = [
  { href: '/dogs', emoji: '🐶', title: '개', count: GUIDES.filter((g) => g.species === 'dog' || g.species === 'both').length, tint: 'bg-[#FFF1EA]' },
  { href: '/cats', emoji: '🐱', title: '고양이', count: GUIDES.filter((g) => g.species === 'cat' || g.species === 'both').length, tint: 'bg-[#EEF4FF]' },
  { href: '/others', emoji: '🦜', title: '기타', count: GUIDES.filter((g) => ['parrot', 'rabbit', 'other'].includes(g.species)).length, tint: 'bg-[#F0F7EE]' },
];

const CATEGORY_LABELS = ['건강', '영양', '품종', '미용', '용품', '훈련', '기초 케어'];

export default function ModernPreviewPage() {
  const featured = GUIDES.slice(0, 6);

  return (
    // 전역 레이아웃의 크림색 배경을 덮어 흰 바탕으로 보여 준다
    <div className="-mx-4 sm:-mx-6 -my-6 sm:-my-8 bg-white text-[#191919]">
      <div className="px-5 sm:px-8 py-4">
        <Link href="/" className="text-xs font-semibold text-[#8A8A8A] hover:text-[#191919]">
          ← 지금 홈으로 돌아가기
        </Link>
      </div>

      {/* 히어로 — 큰 글씨와 넉넉한 여백이 전부인 구성 */}
      <section className="px-5 sm:px-8 pt-16 pb-24 sm:pt-28 sm:pb-36 max-w-5xl mx-auto">
        <p className="animate-fade-up text-sm sm:text-base font-bold text-[#E87A5D] mb-5">반려동물 케어 대백과</p>
        <h1 className="animate-fade-up [animation-delay:.08s] text-[2.75rem] leading-[1.1] sm:text-7xl sm:leading-[1.08] font-extrabold tracking-[-0.035em] mb-7">
          제대로 알고
          <br />
          함께하는 하루
        </h1>
        <p className="animate-fade-up [animation-delay:.16s] text-base sm:text-xl text-[#6B6B6B] leading-relaxed max-w-xl mb-10">
          개·고양이·기타 동물까지. 건강부터 영양, 미용, 훈련까지 흩어진 정보를 한곳에 모았어요.
        </p>
        <div className="animate-fade-up [animation-delay:.24s] flex flex-wrap gap-3">
          <Link
            href="/dogs"
            className="px-7 py-4 rounded-2xl bg-[#191919] hover:bg-[#333] text-white text-[15px] font-bold transition-colors"
          >
            정보 둘러보기
          </Link>
          <Link
            href="/community"
            className="px-7 py-4 rounded-2xl bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#191919] text-[15px] font-bold transition-colors"
          >
            커뮤니티 가기
          </Link>
        </div>
      </section>

      {/* 숫자 — 사이트 규모를 한 줄로 보여 준다 */}
      <section className="border-y border-[#EFEFEF] bg-[#FAFAFA]">
        <dl className="reveal max-w-5xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-3 gap-6 text-center">
          {[
            { label: '정보글', value: GUIDES.length },
            { label: '케어 분야', value: CATEGORY_LABELS.length },
            { label: '동물 분류', value: 3 },
          ].map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block text-3xl sm:text-5xl font-extrabold tracking-tight">{stat.value}</span>
                <span className="block mt-2 text-xs sm:text-sm text-[#8A8A8A] font-medium">{stat.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 분류 카드 — 색 면으로 구분한다 */}
      <section className="px-5 sm:px-8 py-20 sm:py-28 max-w-5xl mx-auto">
        <h2 className="reveal text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] mb-4">
          어떤 아이와
          <br className="sm:hidden" /> 함께하고 있나요?
        </h2>
        <p className="reveal text-[#6B6B6B] mb-12 text-base sm:text-lg">분류를 고르면 필요한 정보만 모아서 보여드려요.</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className={`reveal group ${c.tint} rounded-[28px] p-8 sm:p-9 transition-transform duration-300 hover:-translate-y-1.5`}
            >
              <span className="block text-5xl mb-16 sm:mb-20">{c.emoji}</span>
              <span className="block text-2xl font-extrabold tracking-tight mb-1">{c.title}</span>
              <span className="block text-sm text-[#6B6B6B] mb-6">정보글 {c.count}개</span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-[#191919]">
                보러가기
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 정보글 — 번호를 붙인 담백한 목록 */}
      <section className="bg-[#FAFAFA] border-y border-[#EFEFEF]">
        <div className="px-5 sm:px-8 py-20 sm:py-28 max-w-5xl mx-auto">
          <h2 className="reveal text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] mb-12">자주 찾는 정보</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10">
            {featured.map((g, i) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="reveal group flex items-start gap-5 py-7 border-b border-[#E8E8E8] hover:border-[#191919] transition-colors"
              >
                <span className="text-sm font-bold text-[#C4C4C4] pt-1 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-lg font-bold tracking-tight mb-1.5 group-hover:text-[#E87A5D] transition-colors">
                    {g.title}
                  </span>
                  <span className="block text-sm text-[#6B6B6B] leading-relaxed line-clamp-2">{g.summary}</span>
                </span>
                <span className="text-2xl shrink-0">{g.emoji}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 커뮤니티 — 어두운 면으로 끝맺는다 */}
      <section className="px-5 sm:px-8 py-20 sm:py-28 max-w-5xl mx-auto">
        <div className="reveal rounded-[32px] bg-[#191919] text-white p-10 sm:p-16">
          <p className="text-sm font-bold text-[#E87A5D] mb-5">커뮤니티</p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-tight mb-5">
            우리 아이도
            <br />
            자랑해보세요
          </h2>
          <p className="text-[#A8A8A8] text-base sm:text-lg leading-relaxed mb-10 max-w-md">
            프로필과 사진을 올리면 랜선 집사들이 간식과 응원을 보내줘요.
          </p>
          <Link
            href="/community"
            className="inline-block px-7 py-4 rounded-2xl bg-white hover:bg-[#F0F0F0] text-[#191919] text-[15px] font-bold transition-colors"
          >
            커뮤니티 둘러보기
          </Link>
        </div>
      </section>
    </div>
  );
}
