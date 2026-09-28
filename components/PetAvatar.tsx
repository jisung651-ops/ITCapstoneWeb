import { frameById } from '@/lib/frames';
import type { PetSpecies } from '@/lib/types';

interface PetAvatarProps {
  src: string;
  alt: string;
  species: PetSpecies;
  frame?: string;
  className?: string;
}

/** 반려동물 사진. 사진이 없으면 종 이모지, 보상 프레임이 있으면 테두리를 그린다. */
export function PetAvatar({ src, alt, species, frame, className = 'w-14 h-14 rounded-2xl' }: PetAvatarProps) {
  const frameStyle = frameById(frame);
  return (
    <div className={`relative shrink-0 overflow-hidden bg-[#FAF4ED] ${frameStyle?.className ?? ''} ${className}`}>
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" loading="lazy" />
      ) : (
        <span className="w-full h-full flex items-center justify-center text-2xl" role="img" aria-label={alt}>
          {species === 'dog' ? '🐶' : '🐱'}
        </span>
      )}
    </div>
  );
}
