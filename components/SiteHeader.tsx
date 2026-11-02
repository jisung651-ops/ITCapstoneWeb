import Image from 'next/image';
import Link from 'next/link';
import { Bell, UserRound } from 'lucide-react';
import { getUnreadCount, getViewer } from '@/lib/data';
import { SITE_NAME } from '@/lib/site';
import { SoundToggle } from './SoundToggle';

const NAV = [
  { href: '/', label: '홈' },
  { href: '/dogs', label: '🐶 강아지' },
  { href: '/cats', label: '🐱 고양이' },
  { href: '/others', label: '🦜 나만의 반려동물' },
  { href: '/community', label: '커뮤니티' },
];

export async function SiteHeader() {
  const viewer = await getViewer();
  const unread = viewer ? await getUnreadCount(viewer.id) : 0;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#EBDCCF]">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <Link href="/" className="group flex items-center gap-2 shrink-0">
          <Image
            src="/logo.svg"
            alt=""
            width={36}
            height={36}
            priority
            className="w-9 h-9 rounded-2xl shadow-sm transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110"
          />
          <span className="hidden sm:block font-hand text-xl font-bold text-[#38281F] leading-tight">{SITE_NAME}</span>
        </Link>

        <nav aria-label="주요 메뉴" className="flex items-center gap-0.5 overflow-x-auto scrollbar-none">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-[#6D5344] hover:text-[#38281F] hover:bg-white/70 hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <SoundToggle />
          {viewer ? (
            <>
              <Link
                href="/notifications"
                aria-label={unread ? `읽지 않은 알림 ${unread}개` : '알림'}
                className="relative p-2 rounded-xl bg-white border border-[#EBDCCF] text-[#8C532E] hover:border-[#D5BCAB]"
              >
                <Bell className="w-4 h-4" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#E55934] text-white text-[10px] font-black flex items-center justify-center">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </Link>
              <Link
                href="/my"
                aria-label="내 정보"
                className="p-2 rounded-xl bg-white border border-[#EBDCCF] text-[#8C532E] hover:border-[#D5BCAB]"
              >
                <UserRound className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="px-3 py-2 rounded-xl bg-[#38281F] hover:bg-[#251A14] text-white text-xs font-bold whitespace-nowrap"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
