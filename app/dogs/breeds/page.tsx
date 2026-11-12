import type { Metadata } from 'next';
import { breedsBySpecies } from '@/lib/breeds';
import { BreedList } from '@/components/BreedList';

export const metadata: Metadata = {
  title: '강아지 품종 백과사전',
  description: '크기, 수명, 털빠짐, 성격, 주의할 질병까지 — 인기 견종을 한눈에 비교해 보세요.',
};

export default function DogBreedsPage() {
  const breeds = breedsBySpecies('dog');

  return (
    <BreedList
      emoji="🐾"
      title="강아지 품종 백과사전"
      description="크기, 수명, 털빠짐, 성격, 주의할 질병까지 품종별로 정리했어요."
      basePath="/dogs/breeds"
      breeds={breeds}
    />
  );
}
