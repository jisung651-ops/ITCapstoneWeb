import Link from 'next/link';
import type { PhotoWithPet } from '@/lib/types';

interface PhotoCardProps {
  photo: PhotoWithPet;
  badge?: string;
}

/** 피드·랭킹·챌린지에서 쓰는 사진 카드. 누르면 해당 반려동물 페이지로 간다. */
export function PhotoCard({ photo, badge }: PhotoCardProps) {
  return (
    <Link
      href={`/pet/${photo.pet.slug}`}
      className="group block bg-white rounded-3xl p-2.5 border border-[#EBDCCF] hover:border-[#DFC8B7] hover:shadow-md transition-all"
    >
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#FAF3ED]">
        <img
          src={photo.image_url}
          alt={photo.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {badge && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#E87A5D] text-white">
            {badge}
          </span>
        )}
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/90 text-[#38281F]">
          ❤️ {photo.like_count.toLocaleString()}
        </span>
      </div>
      <div className="px-1 pt-2 pb-0.5">
        <p className="text-xs font-bold text-[#38281F] line-clamp-1">{photo.title}</p>
        <p className="text-[11px] text-[#8C7B6F] line-clamp-1">
          {photo.pet.species === 'dog' ? '🐶' : '🐱'} {photo.pet.name}
          {photo.pet.breed ? ` · ${photo.pet.breed}` : ''}
        </p>
      </div>
    </Link>
  );
}
