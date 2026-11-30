import Link from 'next/link';
import type { Breed, Level } from '@/lib/breeds';
import { HEALTH_DISCLAIMER } from '@/lib/guides';
import { AFFILIATE_DISCLOSURE, shopHref } from '@/lib/affiliate';
import { celebsByBreed } from '@/lib/celebs';
import { CelebCard } from './CelebCard';

function LevelDots({ level, label }: { level: Level; label: string }) {
  return (
    <div>
      <p className="text-[11px] font-bold text-[#A69385] mb-1">{label}</p>
      <p aria-label={`${label} 5단계 중 ${level}단계`} className="text-base tracking-wider">
        <span className="text-[#E87A5D]">{'●'.repeat(level)}</span>
        <span className="text-[#EBDCCF]">{'●'.repeat(5 - level)}</span>
      </p>
    </div>
  );
}

interface BreedDetailProps {
  breed: Breed;
  related: Breed[];
  basePath: string;
  hubHref: string;
  hubLabel: string;
}

export function BreedDetail({ breed, related, basePath, hubHref, hubLabel }: BreedDetailProps) {
  const celebs = celebsByBreed(breed.slug);

  return (
    <article className="max-w-2xl mx-auto">
      <Link href={hubHref} className="text-xs font-bold text-[#C4552E]">
        ← {hubLabel}
      </Link>
      <header className="animate-fade-up mt-3 mb-6">
        <p className="animate-pop-in text-5xl mb-2">{breed.emoji}</p>
        <p className="text-xs font-bold text-[#8C532E] mb-1">품종 백과사전 · {breed.origin}</p>
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F] leading-snug">{breed.name}</h1>
        <p className="text-sm text-[#7D6B5E] mt-2">{breed.summary}</p>
      </header>

      <section className="mb-8 p-5 rounded-3xl bg-white border border-[#EBDCCF]">
        <h2 className="text-sm font-extrabold text-[#38281F] mb-4">📋 한눈에 보기</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <p className="text-[11px] font-bold text-[#A69385] mb-1">크기</p>
            <p className="text-sm font-bold text-[#38281F]">
              {breed.size} · {breed.weightRange}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#A69385] mb-1">수명</p>
            <p className="text-sm font-bold text-[#38281F]">{breed.lifespan}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#A69385] mb-1">털 종류</p>
            <p className="text-sm font-bold text-[#38281F]">{breed.coatType}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <LevelDots level={breed.sheddingLevel} label="털빠짐" />
          <LevelDots level={breed.groomingLevel} label="미용 필요도" />
          <LevelDots level={breed.energyLevel} label="활동량" />
          <LevelDots level={breed.vocalLevel} label="짖음·울음" />
          <LevelDots level={breed.kidsFriendliness} label="아이와 궁합" />
          <LevelDots level={breed.otherPetsFriendliness} label="다른 동물과 궁합" />
        </div>
        {!breed.goodForBeginners && (
          <p className="mt-4 text-xs text-[#8C532E] bg-[#FFF1EA] rounded-xl p-3">
            🔰 활동량·관리 난이도가 있는 편이라, 반려 경험이 없다면 충분히 알아보고 결정하는 게 좋아요.
          </p>
        )}
      </section>

      <section className="mb-7">
        <h2 className="text-lg font-extrabold text-[#38281F] mb-2 pl-3 border-l-4 border-[#F2C9AF] rounded-l">성격</h2>
        <div className="flex flex-wrap gap-2">
          {breed.temperament.map((t) => (
            <span
              key={t}
              className="px-3 py-1.5 rounded-full bg-[#FAF5EE] border border-[#EFE5DA] text-xs font-bold text-[#6D5344]"
            >
              {t}
            </span>
          ))}
        </div>
      </section>

      <section className="mb-7">
        <h2 className="text-lg font-extrabold text-[#38281F] mb-2 pl-3 border-l-4 border-[#F2C9AF] rounded-l">관리 포인트</h2>
        <ul className="space-y-1.5">
          {breed.careTips.map((tip) => (
            <li key={tip} className="flex gap-2 text-[15px] text-[#4E3F35] leading-relaxed">
              <span className="text-[#E87A5D] font-bold">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-7">
        <h2 className="text-lg font-extrabold text-[#38281F] mb-2 pl-3 border-l-4 border-[#F2C9AF] rounded-l">
          주의할 건강 이슈
        </h2>
        <ul className="space-y-1.5">
          {breed.commonHealthIssues.map((issue) => (
            <li key={issue} className="flex gap-2 text-[15px] text-[#4E3F35] leading-relaxed">
              <span className="text-[#E87A5D] font-bold">•</span>
              <span>{issue}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 p-4 rounded-2xl bg-[#F5ECE1] text-xs text-[#6D5344] leading-relaxed">⚠️ {HEALTH_DISCLAIMER}</p>
      </section>

      {celebs.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold text-[#38281F] mb-3 pl-3 border-l-4 border-[#F2C9AF] rounded-l">
            🌟 이 품종과 함께하는 셀럽
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {celebs.map((c) => (
              <CelebCard key={c.slug} celeb={c} compact />
            ))}
          </div>
        </section>
      )}

      <aside className="mt-8 p-5 rounded-3xl bg-white border border-[#EBDCCF]">
        <h2 className="text-sm font-extrabold text-[#38281F] mb-3">🛍️ 함께 보면 좋은 상품</h2>
        <div className="flex flex-wrap gap-2">
          {breed.shopQueries.map((q) => (
            <a
              key={q}
              href={shopHref(q, { source: `breed:${breed.slug}`.slice(0, 20) })}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="px-3 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#EFE5DA] hover:border-[#E87A5D] text-xs font-bold text-[#6D5344]"
            >
              {q} →
            </a>
          ))}
        </div>
        <p className="text-[10px] text-[#A69385] mt-3">{AFFILIATE_DISCLOSURE}</p>
      </aside>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-hand text-2xl font-bold text-[#38281F] mb-3">다른 품종도 보세요</h2>
          <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map((b) => (
              <Link
                key={b.slug}
                href={`${basePath}/${b.slug}`}
                className="hover-lift p-4 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
              >
                <p className="emoji-react text-2xl mb-1 inline-block">{b.emoji}</p>
                <p className="text-xs font-bold text-[#38281F]">{b.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
