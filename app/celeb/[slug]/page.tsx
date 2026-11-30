import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { breedBySlug } from '@/lib/breeds';
import {
  CELEB_DISCLAIMER,
  CELEB_PETS,
  celebBySlug,
  instagramEmbedSrc,
  instagramProfileHref,
} from '@/lib/celebs';
import { CelebCard } from '@/components/CelebCard';
import { JsonLd } from '@/components/JsonLd';
import { absoluteUrl } from '@/lib/site';

export function generateStaticParams() {
  return CELEB_PETS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<'/celeb/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const celeb = celebBySlug(slug);
  if (!celeb) return {};
  const title = `${celeb.celebName}의 반려${celeb.species === 'dog' ? '견' : '묘'} ${celeb.petName} (${celeb.breedLabel})`;
  return {
    title,
    description: celeb.intro,
    alternates: { canonical: `/celeb/${celeb.slug}` },
    openGraph: { type: 'article', title, description: celeb.intro },
  };
}

export default async function CelebDetailPage({ params }: PageProps<'/celeb/[slug]'>) {
  const { slug } = await params;
  const celeb = celebBySlug(slug);
  if (!celeb) notFound();

  const kind = celeb.species === 'dog' ? '견' : '묘';
  const breeds = celeb.breedSlugs.map(breedBySlug).filter((b) => b !== undefined);
  const embeds = celeb.instagramPosts.map(instagramEmbedSrc).filter((src) => src !== null);

  // 같은 품종 셀럽을 먼저, 모자라면 같은 종(강아지/고양이)으로 채운다.
  const others = CELEB_PETS.filter((c) => c.slug !== celeb.slug);
  const sameBreed = others.filter((c) => c.breedSlugs.some((b) => celeb.breedSlugs.includes(b)));
  const related = [...sameBreed, ...others.filter((c) => c.species === celeb.species && !sameBreed.includes(c))].slice(0, 3);

  const accounts = [
    celeb.petInstagram && { label: `${celeb.petName} 전용 계정`, handle: celeb.petInstagram },
    celeb.celebInstagram && { label: `${celeb.celebName} 공식 계정`, handle: celeb.celebInstagram },
  ].filter((a) => !!a);

  return (
    <article className="max-w-2xl mx-auto">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '홈', item: absoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: '셀럽펫', item: absoluteUrl('/celeb') },
            { '@type': 'ListItem', position: 3, name: celeb.petName, item: absoluteUrl(`/celeb/${celeb.slug}`) },
          ],
        }}
      />

      <Link href="/celeb" className="text-xs font-bold text-[#C4552E]">
        ← 셀럽펫 전체 보기
      </Link>

      <header
        className="animate-fade-up mt-3 mb-6 rounded-[2rem] p-8 text-center"
        style={{ backgroundColor: celeb.tint }}
      >
        <p className="animate-pop-in text-6xl mb-3">{celeb.emoji}</p>
        <p className="text-xs font-bold text-[#8C532E] mb-1">
          {celeb.celebRole} · {celeb.celebName}의 반려{kind}
        </p>
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F] leading-snug">{celeb.petName}</h1>
        <p className="text-sm font-bold text-[#6D5344] mt-1">{celeb.breedLabel}</p>
        {celeb.inMemory && (
          <p className="inline-block mt-3 px-3 py-1 rounded-full bg-white/80 text-xs font-bold text-[#6D5344]">
            🌈 무지개다리를 건넌, 오래 기억할 친구예요
          </p>
        )}
      </header>

      <p className="text-[15px] text-[#4E3F35] leading-relaxed mb-8">{celeb.intro}</p>

      {celeb.confidence === 'low' && (
        <p className="mb-8 p-4 rounded-2xl bg-[#FFF1EA] text-xs text-[#8C532E] leading-relaxed">
          ℹ️ 이 친구는 공식 발표보다 팬 커뮤니티에서 알려진 정보가 많아요. 사실과 다른 부분이 있을 수 있어요.
        </p>
      )}

      <section className="mb-8">
        <h2 className="text-lg font-extrabold text-[#38281F] mb-3 pl-3 border-l-4 border-[#F2C9AF] rounded-l">
          📸 공식 게시물
        </h2>
        {embeds.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {embeds.map((src) => (
              <iframe
                key={src}
                src={src}
                title={`${celeb.petName} 인스타그램 게시물`}
                loading="lazy"
                className="w-full h-[560px] rounded-2xl border border-[#EBDCCF] bg-white"
              />
            ))}
          </div>
        )}
        {embeds.length === 0 && (
          <p className="text-sm text-[#7D6B5E] mb-3">{celeb.petName}의 사진은 공식 계정에서 볼 수 있어요.</p>
        )}
        <div className="flex flex-wrap gap-2">
          {accounts.map((a) => (
            <a
              key={a.handle}
              href={instagramProfileHref(a.handle)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover-lift inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E87A5D] text-sm font-bold text-[#38281F]"
            >
              {a.label} <span className="text-[#A69385] font-medium">@{a.handle}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#A69385]" />
            </a>
          ))}
        </div>
      </section>

      {breeds.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-extrabold text-[#38281F] mb-3 pl-3 border-l-4 border-[#F2C9AF] rounded-l">
            🔎 이 품종이 궁금하다면
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {breeds.map((b) => (
              <Link
                key={b.slug}
                href={`/${b.species === 'dog' ? 'dogs' : 'cats'}/breeds/${b.slug}`}
                className="hover-lift flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
              >
                <span className="emoji-react text-3xl inline-block">{b.emoji}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#38281F]">{b.name} 특징과 관리법 →</span>
                  <span className="block text-[11px] text-[#7D6B5E] truncate">{b.summary}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="text-sm font-bold text-[#6D5344] mb-2">출처</h2>
        <ul className="flex flex-wrap gap-x-3 gap-y-1">
          {celeb.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-[#8C532E] hover:underline">
                {s.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-[#A69385] mt-3 leading-relaxed">{CELEB_DISCLAIMER}</p>
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-hand text-2xl font-bold text-[#38281F] mb-3">다른 셀럽펫도 만나보세요</h2>
          <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map((c) => (
              <CelebCard key={c.slug} celeb={c} compact />
            ))}
          </div>
        </section>
      )}

    </article>
  );
}
