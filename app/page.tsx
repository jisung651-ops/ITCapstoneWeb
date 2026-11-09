import Image from 'next/image';
import Link from 'next/link';
import { getViewer } from '@/lib/data';
import { currentChallenge } from '@/lib/challenges';
import { GUIDES } from '@/lib/guides';

// 첫 화면 배경 사진. 열마다 사진 높이 비율(grow)을 달리해 들쭉날쭉한 콜라주처럼 보이게 한다.
// 새 사진을 쓰려면 public/images에 넣고 여기에 한 줄만 추가하면 된다.
interface Tile {
  src: string;
  pos?: string;
  grow: number;
}
const COLUMNS: Tile[][] = [
  [
    { src: '/images/bori/portrait.jpg', pos: '50% 35%', grow: 3 },
    { src: '/images/munji/box.jpg', pos: '50% 30%', grow: 2 },
    { src: '/images/bori/nap.jpg', grow: 2 },
  ],
  [
    { src: '/images/munji/sleep.jpg', grow: 2 },
    { src: '/images/bori/bath.jpg', pos: '70% 60%', grow: 3 },
    { src: '/images/munji/chatter.jpg', grow: 2 },
  ],
  [
    { src: '/images/bori/walk.jpg', pos: '50% 60%', grow: 3 },
    { src: '/images/munji/banner2.jpg', grow: 2 },
    { src: '/images/bori/snack.jpg', grow: 2 },
  ],
  [
    { src: '/images/munji/eat.jpg', grow: 2 },
    { src: '/images/bori/avatar.jpg', pos: '50% 30%', grow: 3 },
  ],
];

const CATEGORIES = [
  {
    href: '/dogs',
    emoji: '🐶',
    title: '강아지',
    description: '예방접종, 하루 칼로리, 위험한 음식, 인기 견종까지',
    tint: 'bg-[#FFF1EA]',
  },
  {
    href: '/cats',
    emoji: '🐱',
    title: '고양이',
    description: '실내 고양이 접종부터 위험한 식물·음식, 묘종 정보까지',
    tint: 'bg-[#EEF4FF]',
  },
  {
    href: '/others',
    emoji: '🦜',
    title: '나만의 반려동물',
    description: '앵무새, 토끼 등 우리 집만의 특별한 가족을 위한 기본 케어',
    tint: 'bg-[#F0F7EE]',
  },
];

const MORE = [
  { href: '/community', emoji: '🏡', title: '커뮤니티', description: '우리 아이 프로필과 사진 자랑' },
  { href: '/ranking', emoji: '🏆', title: '주간 랭킹', description: '이번 주 인기 반려동물' },
  { href: '/challenges', emoji: '📸', title: '챌린지', description: '매주 바뀌는 사진 주제' },
  { href: '/guides', emoji: '📖', title: '정보 글 전체', description: `케어 가이드 ${GUIDES.length}편` },
];

export default async function Home() {
  const challenge = currentChallenge();
  const viewer = await getViewer();
  const highlights = GUIDES.slice(0, 4);

  return (
    // 레이아웃의 폭 제한을 벗어나 화면 가장자리까지 채운다
    <div className="-my-6 sm:-my-8 w-screen ml-[calc(50%-50vw)]">
      {/* 첫 화면 — 사진 콜라주 위에 사이트 설명 */}
      <section className="relative isolate min-h-[calc(100svh-3.75rem)] flex items-center justify-center overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10 flex gap-1.5 sm:gap-2 p-1.5 sm:p-2">
          {COLUMNS.map((col, ci) => (
            <div key={ci} className={`flex-1 flex flex-col gap-1.5 sm:gap-2 ${ci === 3 ? 'hidden sm:flex' : ''}`}>
              {col.map((t, ti) => (
                <div
                  key={t.src}
                  className="animate-fade-up relative overflow-hidden rounded-2xl sm:rounded-3xl min-h-0"
                  style={{ flexGrow: t.grow, flexBasis: 0, animationDelay: `${(ci * 3 + ti) * 0.06}s` }}
                >
                  <Image
                    src={t.src}
                    alt=""
                    fill
                    priority={ti === 0}
                    sizes="(min-width: 640px) 25vw, 34vw"
                    className="object-cover"
                    style={{ objectPosition: t.pos }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
        {/* 글자가 읽히도록 따뜻한 갈색 막을 씌우고, 아래쪽은 본문 배경색으로 이어 준다 */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[#38281F]/60" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 -z-10 bg-gradient-to-t from-[#FAF7F2] to-transparent" />

        <div className="px-6 py-20 text-center text-white max-w-3xl">
          <p className="animate-fade-up text-sm sm:text-base font-bold text-[#FFD9C7] mb-4">🐾 랜선펫파크 · 반려동물 케어 대백과</p>
          <h1 className="animate-fade-up [animation-delay:.08s] font-hand text-4xl sm:text-6xl font-bold leading-[1.25] mb-5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
            반려동물, 제대로 알고 함께해요
          </h1>
          <p className="animate-fade-up [animation-delay:.16s] text-base sm:text-lg leading-relaxed text-white/90 mb-9 max-w-xl mx-auto">
            강아지·고양이·나만의 반려동물까지, 건강·영양·품종 정보를 한곳에서 찾고 우리 아이 사진도 마음껏 자랑하는 반려동물 사이트예요.
            3D 펫파크에서는 우리 아이 캐릭터로 레이스와 해변 놀이를 즐길 수 있어요.
          </p>
          <div className="animate-fade-up [animation-delay:.24s] flex flex-wrap justify-center gap-3">
            <Link href="/dogs" className="hover-lift px-7 py-3.5 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold shadow-sm">
              정보 둘러보기
            </Link>
            <Link
              href={viewer ? '/pet/new' : '/login?next=/pet/new'}
              className="hover-lift px-7 py-3.5 rounded-2xl bg-white/90 text-[#38281F] font-bold"
            >
              우리 아이 자랑하기
            </Link>
            <Link
              href="/park"
              className="hover-lift px-7 py-3.5 rounded-2xl bg-[#38281F]/70 hover:bg-[#38281F]/85 border border-white/40 text-white font-bold backdrop-blur-sm"
            >
              🎡 펫파크 놀러가기
            </Link>
          </div>
          <p aria-hidden className="animate-float mt-10 text-xs font-bold text-white/80">아래로 스크롤 ↓</p>
        </div>
      </section>

      {/* 이어지는 구역 — 첫 화면에 맞춰 넓게 쓴다 */}
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-12 sm:pt-24 sm:pb-16 space-y-20 sm:space-y-28">
        <section aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="reveal font-hand text-3xl sm:text-5xl font-bold leading-snug text-[#38281F] mb-3">
            어떤 아이와 함께하고 있나요?
          </h2>
          <p className="reveal text-[#6D5344] mb-8 sm:mb-10">분류를 고르면 필요한 정보만 모아서 보여드려요.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {CATEGORIES.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className={`reveal hover-lift ${c.tint} rounded-[2rem] p-8 sm:p-10 border border-white flex flex-col min-h-64 sm:min-h-80`}
              >
                <span className="emoji-react inline-block self-start text-6xl sm:text-7xl mb-auto">{c.emoji}</span>
                <span className="block font-hand text-3xl sm:text-4xl font-bold text-[#38281F] mt-10">{c.title}</span>
                <span className="block text-sm text-[#6D5344] mt-2 leading-relaxed">{c.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="highlights-heading">
          <div className="flex items-end justify-between gap-4 mb-8 sm:mb-10">
            <h2 id="highlights-heading" className="reveal font-hand text-3xl sm:text-5xl font-bold leading-snug text-[#38281F]">
              📖 이런 정보들을 찾아볼 수 있어요
            </h2>
            <Link href="/guides" className="shrink-0 text-sm font-bold text-[#C4552E] hover:underline">
              전체 보기 →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {highlights.map((g) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="reveal hover-lift p-6 rounded-3xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
              >
                <span className="emoji-react inline-block text-4xl mb-3">{g.emoji}</span>
                <span className="block font-bold text-[#38281F] mb-1.5 leading-snug">{g.title}</span>
                <span className="block text-sm text-[#7D6B5E] line-clamp-3 leading-relaxed">{g.summary}</span>
              </Link>
            ))}
          </div>
          {/* 모든 글로 가는 링크를 홈에도 둬서 검색엔진과 방문자가 한 번에 닿게 한다 */}
          <ul className="reveal flex flex-wrap gap-2 mt-6">
            {GUIDES.slice(highlights.length).map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guides/${g.slug}`}
                  className="inline-block px-3.5 py-2 rounded-full bg-white border border-[#EBDCCF] hover:border-[#E8C7AE] text-xs sm:text-sm font-bold text-[#6D5344] transition-colors"
                >
                  {g.emoji} {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="community-heading">
          <h2 id="community-heading" className="reveal font-hand text-3xl sm:text-5xl font-bold leading-snug text-[#38281F] mb-8 sm:mb-10">
            🐾 우리 아이도 자랑해보세요
          </h2>
          <div className="reveal rounded-[2rem] bg-[#FFF8E6] border border-[#F6E0A8] p-6 sm:p-10 shadow-warm flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-12">
            <div className="flex items-center gap-5 flex-1 min-w-0">
              <span className="animate-float text-6xl sm:text-7xl">{challenge.emoji}</span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#B8860B] mb-1">이번 주 커뮤니티 챌린지</p>
                <p className="font-hand text-2xl sm:text-4xl font-bold text-[#38281F] leading-snug">
                  {challenge.hashtag} {challenge.title}
                </p>
                <p className="text-sm text-[#7D6B5E] mt-1">{challenge.description}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={viewer ? '/pet/new' : '/login?next=/pet/new'}
                className="hover-lift px-6 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold shadow-sm"
              >
                우리 아이 자랑하기
              </Link>
              <Link
                href="/community"
                className="hover-lift px-6 py-3 rounded-2xl bg-white border border-[#EBDCCF] text-[#6D5344] font-bold"
              >
                커뮤니티 둘러보기 →
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="more-heading">
          <h2 id="more-heading" className="reveal font-hand text-3xl sm:text-5xl font-bold leading-snug text-[#38281F] mb-8 sm:mb-10">
            더 놀러 가볼까요?
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {MORE.map((m) => (
              <Link key={m.href} href={m.href} className="reveal hover-lift p-6 rounded-3xl bg-white border border-[#EBDCCF]">
                <span className="emoji-react inline-block text-4xl mb-3">{m.emoji}</span>
                <span className="block font-hand text-2xl sm:text-3xl font-bold text-[#38281F]">{m.title}</span>
                <span className="block text-sm text-[#7D6B5E] mt-1">{m.description}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
