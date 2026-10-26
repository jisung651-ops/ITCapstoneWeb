import Link from 'next/link';
import type { PetSummary } from '@/lib/types';
import { PetAvatar } from './PetAvatar';

interface PetCardProps {
  pet: PetSummary;
  rank?: number;
  scoreLabel?: string;
}

export function PetCard({ pet, rank, scoreLabel }: PetCardProps) {
  return (
    <Link
      href={`/pet/${pet.slug}`}
      className="group hover-lift flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
    >
      {rank !== undefined && (
        <span
          className={`w-7 text-center text-sm font-black ${rank <= 3 ? 'text-[#E87A5D]' : 'text-[#A69385]'}`}
        >
          {rank}
        </span>
      )}
      <PetAvatar src={pet.avatar_url} alt={pet.name} species={pet.species} frame={pet.frame} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-[#38281F] group-hover:text-[#E87A5D] truncate">{pet.name}</span>
          <span className="emoji-react inline-block text-xs">{pet.species === 'dog' ? '🐶' : '🐱'}</span>
        </div>
        <p className="text-xs text-[#8C7B6F] truncate">{pet.breed || (pet.species === 'dog' ? '강아지' : '고양이')}</p>
      </div>
      <span className="text-[11px] font-bold text-[#C4552E] bg-[#FDECE4] px-2 py-1 rounded-full whitespace-nowrap">
        {scoreLabel ?? `🍖 ${pet.treat_count.toLocaleString()}`}
      </span>
    </Link>
  );
}
