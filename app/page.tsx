import Link from 'next/link';
import { getViewer } from '@/lib/data';
import { currentChallenge } from '@/lib/challenges';
import { GUIDES } from '@/lib/guides';

const CATEGORIES = [
  {
    href: '/dogs',
    emoji: '🐶',
    title: '개',
    description: '예방접종, 하루 칼로리, 위험한 음식, 인기 견종까지',
  },
  {
    href: '/cats',
    emoji: '🐱',
    title: '고양이',
    description: '실내 고양이 접종부터 위험한 식물·음식, 묘종 정보까지',
  },
  {
    href: '/others',
    emoji: '🦜',
    title: '기타',
    description: '앵무새, 토끼 등 다른 반려동물의 기본 케어 정보',
  },
];

export default async function Home() {
  const challenge = currentChallenge();
  const viewer = await getViewer();
  const highlights = GUIDES.slice(0, 3);

  return (
    <div className="space-y-12">
      <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFF3EA] to-[#FAE7DA] border border-[#F2D6C4] p-6 sm:p-10 text-center shadow-warm">
        {/* 배경에 흩어진 발자국 — 장식이라 읽어 줄 필요는 없다 */}
        <span aria-hidden className="pointer-events-none absolute -left-2 top-6 text-5xl opacity-10 rotate-12">🐾</span>
        <span aria-hidden className="pointer-events-none absolute right-4 bottom-4 text-6xl opacity-10 -rotate-12">🐾</span>

        <p className="animate-pop-in text-5xl mb-3">
          <span className="inline-block animate-float">📚</span>
          <span className="inline-block animate-float [animation-delay:.6s]">🐾</span>
        </p>
        <h1 className="font-hand text-4xl sm:text-6xl font-bold text-[#38281F] mb-3">
          반려동물, 제대로 알고 함께해요
        </h1>
        <p className="text-sm sm:text-base text-[#6D5344] max-w-xl mx-auto leading-relaxed">
          개·고양이·기타 동물까지, 건강·영양·품종 정보를 한곳에서 찾아보는 반려동물 케어 대백과예요.
        </p>
      </section>

      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="font-hand text-3xl sm:text-4xl font-bold text-[#38281F] mb-5">
          어떤 아이와 함께하고 있나요?
        </h2>
        <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="hover-lift p-6 rounded-3xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE] text-center"
            >
              <p className="emoji-react text-6xl mb-3 inline-block">{c.emoji}</p>
              <p className="font-hand text-2xl font-bold text-[#38281F] mb-1">{c.title}</p>
              <p className="text-xs text-[#7D6B5E] leading-relaxed">{c.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="highlights-heading">
        <h2 id="highlights-heading" className="font-hand text-3xl sm:text-4xl font-bold text-[#38281F] mb-5">
          📖 이런 정보들을 찾아볼 수 있어요
        </h2>
        <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3">
          {highlights.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="hover-lift p-4 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
            >
              <p className="emoji-react text-3xl mb-1 inline-block">{g.emoji}</p>
              <p className="text-sm font-bold text-[#38281F] mb-1">{g.title}</p>
              <p className="text-xs text-[#7D6B5E] line-clamp-2">{g.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="community-heading">
        <h2 id="community-heading" className="font-hand text-3xl sm:text-4xl font-bold text-[#38281F] mb-5">
          🐾 우리 아이도 자랑해보세요
        </h2>
        <div className="animate-fade-up rounded-3xl bg-[#FFF8E6] border border-[#F6E0A8] p-5 sm:p-6 shadow-warm">
          <div className="flex items-center gap-4">
            <span className="animate-float text-5xl">{challenge.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-[#B8860B]">이번 주 커뮤니티 챌린지</p>
              <p className="font-hand text-2xl sm:text-3xl font-bold text-[#38281F]">
                {challenge.hashtag} {challenge.title}
              </p>
              <p className="text-xs text-[#7D6B5E] truncate">{challenge.description}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <Link
              href={viewer ? '/pet/new' : '/login?next=/pet/new'}
              className="hover-lift px-5 py-2.5 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-sm shadow-sm"
            >
              우리 아이 자랑하기
            </Link>
            <Link
              href="/community"
              className="hover-lift px-5 py-2.5 rounded-2xl bg-white border border-[#EBDCCF] text-[#6D5344] font-bold text-sm"
            >
              커뮤니티 둘러보기 →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
