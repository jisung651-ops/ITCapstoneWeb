'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CelebPet } from '@/lib/celebs';
import { CelebCard } from './CelebCard';

type Filter = 'all' | 'dog' | 'cat';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'dog', label: '🐶 강아지' },
  { value: 'cat', label: '🐱 고양이' },
];

const chipClass = (active: boolean) =>
  `px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
    active ? 'bg-[#38281F] text-white border-[#38281F]' : 'bg-white border-[#EBDCCF] text-[#7D6B5E] hover:border-[#E8C7AE]'
  }`;

export function CelebList({ celebs }: { celebs: CelebPet[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const filtered = filter === 'all' ? celebs : celebs.filter((c) => c.species === filter);

  return (
    <>
      <nav aria-label="종류로 필터링" className="stagger flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f.value === 'all' ? celebs.length : celebs.filter((c) => c.species === f.value).length;
          return (
            <button key={f.value} type="button" onClick={() => setFilter(f.value)} className={chipClass(filter === f.value)}>
              {f.label} {count}
            </button>
          );
        })}
        <Link href="/dogs/breeds" className="ml-auto self-center text-xs font-bold text-[#C4552E] hover:underline">
          품종 백과사전 →
        </Link>
      </nav>

      <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <CelebCard key={c.slug} celeb={c} />
        ))}
      </div>
    </>
  );
}
