import type { Metadata } from 'next';
import { GUIDES } from '@/lib/guides';
import { InfoCategoryHub } from '@/components/InfoCategoryHub';

export const metadata: Metadata = {
  title: '강아지 정보',
  description: '강아지 예방접종 일정, 하루 적정 칼로리, 위험한 음식, 인기 견종까지 강아지를 위한 케어 정보를 모았어요.',
};

export default function DogsPage() {
  const guides = GUIDES.filter((g) => g.species === 'dog' || g.species === 'both');

  return (
    <InfoCategoryHub
      emoji="🐶"
      title="강아지 정보"
      description="강아지와 건강하게 오래 함께하기 위한 기본 정보를 모았어요."
      guides={guides}
      breeds={{
        href: '/dogs/breeds',
        emoji: '🐾',
        title: '견종 백과사전 보러가기',
        description: '크기, 수명, 털빠짐, 주의할 질병까지 품종별로 정리했어요.',
      }}
      community={{
        href: '/community?species=dog#explore',
        emoji: '🐶',
        title: '강아지 키우는 집사들 보러가기',
        description: '커뮤니티에서 다른 강아지들의 사진과 일상을 구경해보세요.',
      }}
    />
  );
}
