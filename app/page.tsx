import Link from 'next/link';
import { Search } from 'lucide-react';
import { getFeed, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { currentChallenge } from '@/lib/challenges';
import { GUIDES } from '@/lib/guides';
import type { PetSpecies } from '@/lib/types';
import { PetCard } from '@/components/PetCard';
import { PhotoCard } from '@/components/PhotoCard';
import { SetupNotice } from '@/components/SetupNotice';

const SPECIES_FILTERS: { value: '' | PetSpecies; label: string }[] = [
  { value: '', label: '전체' },
  { value: 'dog', label: '🐶 강아지' },
  { value: 'cat', label: '🐱 고양이' },
];

function filterHref(species: string, breed: string) {
  const params = new URLSearchParams();
  if (species) params.set('species', species);
  if (breed) params.set('breed', breed);
  const qs = params.toString();
  return qs ? `/?${qs}#explore` : '/#explore';
}

export default async function Home({ searchParams }: PageProps<'/'>) {
  const params = await searchParams;
  const species = params.species === 'dog' || params.species === 'cat' ? params.species : undefined;
  const breed = typeof params.breed === 'string' ? params.breed.trim().slice(0, 20) : '';
  const challenge = currentChallenge();

  const viewer = await getViewer();
  const feed = isSupabaseConfigured ? await getFeed({ species, breed }) : null;

  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-gradient-to-br from-[#FFF3EA] to-[#FAE7DA] border border-[#F2D6C4] p-6 sm:p-10 text-center">
        <p className="text-4xl mb-2">🐶🐱</p>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#38281F] tracking-tight mb-2">
          우리 아이, 랜선으로 자랑해요
        </h1>
        <p className="text-sm sm:text-base text-[#6D5344] mb-5">
          프로필과 일상 사진을 올리고 링크를 공유하면, 랜선 집사들이 간식과 응원을 보내줘요.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            href={viewer ? '/pet/new' : '/login?next=/pet/new'}
            className="px-6 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-sm shadow-sm"
          >
            우리 아이 자랑하기
          </Link>
          <Link href="#explore" className="px-6 py-3 rounded-2xl bg-white border border-[#EBDCCF] text-[#6D5344] font-bold text-sm">
            구경하기
          </Link>
        </div>
      </section>

      <Link
        href="/challenges"
        className="flex items-center gap-4 p-5 rounded-3xl bg-[#FFF8E6] border border-[#F6E0A8] hover:shadow-sm transition-shadow"
      >
        <span className="text-4xl">{challenge.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-[#B8860B]">이번 주 챌린지</p>
          <p className="text-base sm:text-lg font-extrabold text-[#38281F]">
            {challenge.hashtag} {challenge.title}
          </p>
          <p className="text-xs text-[#7D6B5E] truncate">{challenge.description}</p>
        </div>
        <span className="text-sm font-bold text-[#B8860B] whitespace-nowrap">참여하기 →</span>
      </Link>

      {!feed ? (
        <SetupNotice />
      ) : (
        <>
          <section aria-labelledby="popular-heading">
            <div className="flex items-end justify-between mb-4">
              <h2 id="popular-heading" className="text-xl sm:text-2xl font-extrabold text-[#38281F]">
                🔥 오늘의 인기 반려동물
              </h2>
              <Link href="/ranking" className="text-xs font-bold text-[#C4552E]">
                주간 랭킹 보기 →
              </Link>
            </div>
            {feed.popularToday.length === 0 ? (
              <p className="text-sm text-[#A69385]">아직 등록된 반려동물이 없어요. 첫 번째 주인공이 되어 주세요!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {feed.popularToday.map(({ pet, score }, i) => (
                  <PetCard key={pet.id} pet={pet} rank={i + 1} scoreLabel={score ? `오늘 ❤️ ${score.toLocaleString()}` : undefined} />
                ))}
              </div>
            )}
          </section>

          <section id="explore" aria-labelledby="explore-heading" className="scroll-mt-20">
            <h2 id="explore-heading" className="text-xl sm:text-2xl font-extrabold text-[#38281F] mb-4">
              📸 새로 올라온 사진
            </h2>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
              <div className="flex items-center gap-2">
                {SPECIES_FILTERS.map((f) => (
                  <Link
                    key={f.label}
                    href={filterHref(f.value, breed)}
                    aria-current={(species ?? '') === f.value ? 'true' : undefined}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                      (species ?? '') === f.value
                        ? 'bg-[#E87A5D] text-white'
                        : 'bg-white text-[#7D6B5E] border border-[#EBDCCF] hover:border-[#D5BCAB]'
                    }`}
                  >
                    {f.label}
                  </Link>
                ))}
              </div>
              <form action="/" className="flex-1 flex items-center gap-2 sm:max-w-xs sm:ml-auto">
                {species && <input type="hidden" name="species" value={species} />}
                <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#EBDCCF] focus-within:ring-2 focus-within:ring-[#E87A5D]">
                  <Search className="w-4 h-4 text-[#A69385]" />
                  <span className="sr-only">품종 검색</span>
                  <input
                    type="search"
                    name="breed"
                    defaultValue={breed}
                    placeholder="품종 검색 (예: 말티즈)"
                    className="flex-1 min-w-0 text-sm focus:outline-none bg-transparent"
                  />
                </label>
                <button type="submit" className="px-3 py-2 rounded-xl bg-[#38281F] text-white text-xs font-bold">
                  검색
                </button>
              </form>
            </div>

            {feed.photos.length === 0 ? (
              <p className="text-sm text-[#A69385] py-8 text-center">조건에 맞는 사진이 없어요.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {feed.photos.map((photo) => (
                  <PhotoCard key={photo.id} photo={photo} />
                ))}
              </div>
            )}

            {feed.pets.length > 0 && (
              <div className="mt-8">
                <h3 className="text-base font-extrabold text-[#38281F] mb-3">새로 온 친구들</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {feed.pets.map((pet) => (
                    <PetCard key={pet.id} pet={pet} />
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      <section aria-labelledby="guides-heading">
        <div className="flex items-end justify-between mb-4">
          <h2 id="guides-heading" className="text-xl sm:text-2xl font-extrabold text-[#38281F]">
            📚 반려생활 정보
          </h2>
          <Link href="/guides" className="text-xs font-bold text-[#C4552E]">
            전체 보기 →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {GUIDES.slice(0, 3).map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="p-4 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#DFC8B7] hover:shadow-sm"
            >
              <p className="text-2xl mb-1">{g.emoji}</p>
              <p className="text-sm font-bold text-[#38281F] mb-1">{g.title}</p>
              <p className="text-xs text-[#7D6B5E] line-clamp-2">{g.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
