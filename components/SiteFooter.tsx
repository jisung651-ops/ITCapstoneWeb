import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-[#EBDCCF] bg-[#F4EDE4]/60 py-8 px-4 text-center">
      <div className="max-w-xl mx-auto space-y-2">
        <div className="flex items-center justify-center gap-1.5 text-[#8C532E]">
          <span className="animate-float">🐾</span>
          <span className="font-hand text-2xl font-bold">우리 집 반려동물 랜선 자랑</span>
          <span className="animate-float [animation-delay:.8s]">🐾</span>
        </div>
        <p className="text-xs text-[#8C7B6F] leading-relaxed">
          모든 반려동물이 따뜻한 보금자리에서 사랑받으며 매일 맛있는 간식을 먹는 세상을 꿈꿉니다.
        </p>
        <nav className="flex items-center justify-center gap-3 text-[11px] text-[#A69385] pt-1">
          <Link href="/dogs" className="hover:text-[#6D5344]">개</Link>
          <Link href="/cats" className="hover:text-[#6D5344]">고양이</Link>
          <Link href="/others" className="hover:text-[#6D5344]">기타</Link>
          <Link href="/community" className="hover:text-[#6D5344]">커뮤니티</Link>
        </nav>
        <p className="text-[11px] text-[#A69385]">© 2026 Online Pet Showcase</p>
      </div>
    </footer>
  );
}
