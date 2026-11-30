import type { Metadata } from 'next';
import { CELEB_DISCLAIMER, CELEB_PETS } from '@/lib/celebs';
import { CelebList } from '@/components/CelebList';

export const metadata: Metadata = {
  title: '셀럽펫 — 스타들의 반려동물',
  description: '정국의 밤, 제니의 쿠마, 로제의 행크까지. 스타들이 함께 사는 강아지·고양이와 그 품종 이야기를 모았어요.',
  alternates: { canonical: '/celeb' },
};

export default function CelebPage() {
  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">🌟</span> 셀럽펫
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-1">
          스타들이 함께 사는 강아지·고양이를 만나보고, 우리 아이와 같은 품종인지도 확인해 보세요.
        </p>
      </header>

      <CelebList celebs={CELEB_PETS} />

      <p className="text-[11px] text-[#A69385] leading-relaxed">{CELEB_DISCLAIMER}</p>
    </div>
  );
}
