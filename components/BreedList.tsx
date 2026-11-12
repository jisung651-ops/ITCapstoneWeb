'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Breed, BreedSize } from '@/lib/breeds';

const SIZES: BreedSize[] = ['소형', '중형', '대형'];

const chipClass = (active: boolean) =>
  `px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
    active ? 'bg-[#38281F] text-white border-[#38281F]' : 'bg-white border-[#EBDCCF] text-[#7D6B5E] hover:border-[#E8C7AE]'
  }`;

interface BreedListProps {
  emoji: string;
  title: string;
  description: string;
  basePath: string;
  breeds: Breed[];
}

export function BreedList({ emoji, title, description, basePath, breeds }: BreedListProps) {
  const [size, setSize] = useState<BreedSize | 'all'>('all');
  const filtered = size === 'all' ? breeds : breeds.filter((b) => b.size === size);

  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">{emoji}</span> {title}
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-1">{description}</p>
      </header>

      <nav aria-label="크기로 필터링" className="stagger flex flex-wrap gap-2">
        <button type="button" onClick={() => setSize('all')} className={chipClass(size === 'all')}>
          전체 {breeds.length}
        </button>
        {SIZES.map((s) => {
          const count = breeds.filter((b) => b.size === s).length;
          if (count === 0) return null;
          return (
            <button key={s} type="button" onClick={() => setSize(s)} className={chipClass(size === s)}>
              {s} {count}
            </button>
          );
        })}
      </nav>

      <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((b) => (
          <Link
            key={b.slug}
            href={`${basePath}/${b.slug}`}
            className="hover-lift p-5 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
          >
            <p className="emoji-react text-4xl mb-2 inline-block">{b.emoji}</p>
            <p className="text-sm font-bold text-[#38281F] mb-1">{b.name}</p>
            <p className="text-[11px] font-bold text-[#8C532E] mb-1.5">
              {b.size} · {b.weightRange}
            </p>
            <p className="text-xs text-[#7D6B5E] leading-relaxed">{b.summary}</p>
            <div className="flex flex-wrap gap-1 mt-2.5">
              {b.temperament.slice(0, 2).map((t) => (
                <span key={t} className="px-2 py-0.5 rounded-full bg-[#FAF5EE] text-[10px] font-bold text-[#8C532E]">
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
