import type { Metadata } from 'next';
import { GUIDES } from '@/lib/guides';
import { InfoCategoryHub } from '@/components/InfoCategoryHub';

export const metadata: Metadata = {
  title: '고양이 정보',
  description: '고양이 예방접종 일정, 하루 적정 칼로리, 위험한 음식·식물, 인기 묘종까지 고양이를 위한 케어 정보를 모았어요.',
};

export default function CatsPage() {
  const guides = GUIDES.filter((g) => g.species === 'cat' || g.species === 'both');

  return (
    <InfoCategoryHub
      emoji="🐱"
      title="고양이 정보"
      description="고양이와 건강하게 오래 함께하기 위한 기본 정보를 모았어요."
      guides={guides}
      community={{
        href: '/community?species=cat#explore',
        emoji: '🐱',
        title: '고양이 키우는 집사들 보러가기',
        description: '커뮤니티에서 다른 고양이들의 사진과 일상을 구경해보세요.',
      }}
    />
  );
}
