import Link from 'next/link';
import { AFFILIATE_DISCLOSURE } from '@/lib/affiliate';
import { HEALTH_DISCLAIMER } from '@/lib/guides';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

const CONTACT_EMAIL = 'plmn0987@dongyang.ac.kr';

// 웹페이지 만들기 수업 '패밀리 사이트' 상호 링크 과제용 — 같은 학기 다른 학생들 사이트 모음
const FAMILY_SITES: { name: string; href: string }[] = [
  { name: '원클릭에이아이', href: 'https://oneclickai.co.kr' },
  { name: 'DETOUR AI', href: 'https://detourai.co.kr' },
  { name: 'Study License', href: 'https://itcert-study.kr' },
  { name: '냉장고 퍼먹기', href: 'https://refrirecipe.kr' },
  { name: '뮤즈닷컴', href: 'https://mustock.kr' },
  { name: 'Z-DAY : 좀비 사태 생존 게임', href: 'https://zombisurvival.com' },
  { name: '나만의 피아노 연습 노트', href: 'https://pianote.kr' },
  { name: '사라진 인터넷 박물관', href: 'https://internetmuseum.kr' },
  { name: '메시지 탐정', href: 'https://msgcase.kr' },
  { name: 'GiftFinder', href: 'https://giftfinder.kr' },
  { name: 'CAPSULE POP', href: 'https://capsulepop.co.kr' },
  { name: 'WHERE TO?', href: 'https://whereto.co.kr' },
  { name: '월급 좀도둑', href: 'https://www.salarytinythief.com/' },
  { name: '화장실지도', href: 'https://www.seeunext.co.kr/' },
  { name: 'B - Course', href: 'https://bcourse.co.kr' },
  { name: '팬더스', href: 'https://www.goblin-suriver.kr/' },
  { name: '국내여행 어디로 갈까?', href: 'https://tripdart.kr' },
  { name: '거대 고양이 8분 대결', href: 'https://lasttrain.kr' },
  { name: '뉴트리비다', href: 'https://nutrivida.kr' },
  { name: '우리 강아지 행복하개? 3D', href: 'https://1q2w3e4r5t.com' },
  { name: '오늘 저녁 뭐 먹지', href: 'https://www.carryaout.co.kr/' },
];

const LINK_GROUPS: { heading: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    heading: '정보',
    links: [
      { href: '/dogs', label: '강아지' },
      { href: '/cats', label: '고양이' },
      { href: '/guides', label: '전체 정보글' },
    ],
  },
  {
    heading: '커뮤니티',
    links: [
      { href: '/community', label: '둘러보기' },
      { href: '/ranking', label: '주간 랭킹' },
      { href: '/challenges', label: '챌린지' },
    ],
  },
  {
    heading: '사이트',
    links: [
      { href: '/privacy', label: '개인정보 처리방침' },
      { href: '/rss.xml', label: 'RSS 구독', external: true },
      { href: '/sitemap.xml', label: '사이트맵', external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#EBDCCF] bg-[#F4EDE4]/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-6">
          {/* 사이트 소개 — 모바일에서는 두 칸을 다 쓴다 */}
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-1.5 text-[#8C532E] mb-2">
              <span className="animate-float">🐾</span>
              <span className="font-hand text-xl font-bold leading-tight">{SITE_NAME}</span>
              <span className="text-[11px] font-semibold text-[#A69385]">{SITE_TAGLINE}</span>
            </div>
            <p className="text-xs text-[#8C7B6F] leading-relaxed">
              모든 반려동물이 따뜻한 보금자리에서 사랑받으며 매일 맛있는 간식을 먹는 세상을 꿈꿉니다.
            </p>
          </div>

          {LINK_GROUPS.map((group) => (
            <nav key={group.heading} aria-labelledby={`footer-${group.heading}`}>
              <h2 id={`footer-${group.heading}`} className="text-xs font-bold text-[#6D5344] mb-3">
                {group.heading}
              </h2>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      // 라우트 핸들러가 내려주는 XML이라 클라이언트 라우팅 대상이 아니다
                      <a href={link.href} className="text-xs text-[#A69385] hover:text-[#6D5344]">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-xs text-[#A69385] hover:text-[#6D5344]">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-[#E3D4C5] space-y-3">
          <p className="text-[11px] text-[#8C7B6F] leading-relaxed">
            <span className="font-bold">건강 정보 안내</span> · {HEALTH_DISCLAIMER}
          </p>
          <p className="text-[11px] text-[#A69385] leading-relaxed">{AFFILIATE_DISCLOSURE}</p>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1 text-[11px] text-[#A69385]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© 2026 {SITE_NAME}</span>
              <span aria-hidden className="text-[#D5BCAB]">|</span>
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[#6D5344]">
                문의 {CONTACT_EMAIL}
              </a>
            </div>

            {/* 패밀리 사이트 목록: details/summary라 접혀 있어도 링크가 HTML에 그대로 남는다 */}
            <details className="relative">
              <summary className="list-none cursor-pointer select-none px-3 py-1.5 rounded-full border border-[#D5BCAB] text-[#6D5344] font-bold text-[11px] hover:bg-[#EFE2D3] [&::-webkit-details-marker]:hidden">
                FAMILY SITE
              </summary>
              <ul className="absolute bottom-full right-0 mb-2 w-60 max-h-72 overflow-y-auto rounded-2xl border border-[#EBDCCF] bg-white shadow-lg py-2 z-10">
                {FAMILY_SITES.map((site) => (
                  <li key={site.href}>
                    <a
                      href={site.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-3 py-1.5 text-xs text-[#6D5344] hover:bg-[#F4EDE4]"
                    >
                      {site.name}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </footer>
  );
}
