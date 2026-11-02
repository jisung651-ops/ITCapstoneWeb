import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES, HEALTH_DISCLAIMER, guideBySlug } from '@/lib/guides';
import { AFFILIATE_DISCLOSURE, shopHref } from '@/lib/affiliate';
import { MEDIA_DISCLOSURE, instagramTagHref, youtubeSearchHref } from '@/lib/media';
import { CalorieCalculator } from '@/components/CalorieCalculator';
import { JsonLd } from '@/components/JsonLd';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<'/guides/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: { type: 'article', title: guide.title, description: guide.summary },
  };
}

export default async function GuidePage({ params }: PageProps<'/guides/[slug]'>) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();

  const related = GUIDES.filter((g) => g.slug !== guide.slug && (g.species === guide.species || g.species === 'both')).slice(0, 3);

  return (
    <article className="max-w-2xl mx-auto">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: guide.title,
              description: guide.summary,
              articleSection: guide.category,
              inLanguage: 'ko-KR',
              mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
              image: absoluteUrl(`/guides/${guide.slug}/opengraph-image`),
              publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: '홈', item: absoluteUrl('/') },
                { '@type': 'ListItem', position: 2, name: '반려생활 정보', item: absoluteUrl('/guides') },
                { '@type': 'ListItem', position: 3, name: guide.title, item: absoluteUrl(`/guides/${guide.slug}`) },
              ],
            },
          ],
        }}
      />
      <Link href="/guides" className="text-xs font-bold text-[#C4552E]">
        ← 반려생활 정보
      </Link>
      <header className="animate-fade-up mt-3 mb-6">
        <p className="animate-pop-in text-5xl mb-2">{guide.emoji}</p>
        <p className="text-xs font-bold text-[#8C532E] mb-1">{guide.category}</p>
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F] leading-snug">{guide.title}</h1>
        <p className="text-sm text-[#7D6B5E] mt-2">{guide.summary}</p>
      </header>

      {guide.calculator && (
        <div className="mb-8">
          <CalorieCalculator />
        </div>
      )}

      <div className="stagger space-y-7">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            {/* 본문은 읽기 위한 영역이라 손글씨체 대신 가독성 좋은 본문 폰트를 유지한다 */}
            <h2 className="text-lg font-extrabold text-[#38281F] mb-2 pl-3 border-l-4 border-[#F2C9AF] rounded-l">
              {section.heading}
            </h2>
            {section.paragraphs?.map((p) => (
              <p key={p} className="text-[15px] text-[#4E3F35] leading-relaxed mb-2">
                {p}
              </p>
            ))}
            {section.items && (
              <ul className="space-y-1.5 mt-2">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-2 text-[15px] text-[#4E3F35] leading-relaxed">
                    <span className="text-[#E87A5D] font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {guide.category !== '품종' && (
        <p className="mt-8 p-4 rounded-2xl bg-[#F5ECE1] text-xs text-[#6D5344] leading-relaxed">⚠️ {HEALTH_DISCLAIMER}</p>
      )}

      {guide.media && (guide.media.youtubeQuery || guide.media.instagramTag) && (
        <aside className="mt-8 p-5 rounded-3xl bg-white border border-[#EBDCCF]">
          <h2 className="text-sm font-extrabold text-[#38281F] mb-3">📺 관련 영상·게시물 보러가기</h2>
          <div className="flex flex-wrap gap-2">
            {guide.media.youtubeQuery && (
              <a
                href={youtubeSearchHref(guide.media.youtubeQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#EFE5DA] hover:border-[#E87A5D] text-xs font-bold text-[#6D5344]"
              >
                ▶️ 유튜브에서 &ldquo;{guide.media.youtubeQuery}&rdquo; 검색
              </a>
            )}
            {guide.media.instagramTag && (
              <a
                href={instagramTagHref(guide.media.instagramTag)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#EFE5DA] hover:border-[#E87A5D] text-xs font-bold text-[#6D5344]"
              >
                📷 인스타그램 #{guide.media.instagramTag}
              </a>
            )}
          </div>
          <p className="text-[10px] text-[#A69385] mt-3">{MEDIA_DISCLOSURE}</p>
        </aside>
      )}

      <aside className="mt-8 p-5 rounded-3xl bg-white border border-[#EBDCCF]">
        <h2 className="text-sm font-extrabold text-[#38281F] mb-3">🛍️ 함께 보면 좋은 상품</h2>
        <div className="flex flex-wrap gap-2">
          {guide.shopQueries.map((q) => (
            <a
              key={q}
              href={shopHref(q, { source: `guide:${guide.slug}`.slice(0, 20) })}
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
          <h2 className="font-hand text-2xl font-bold text-[#38281F] mb-3">다른 글도 읽어 보세요</h2>
          <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map((g) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="hover-lift p-4 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
              >
                <p className="emoji-react text-2xl mb-1 inline-block">{g.emoji}</p>
                <p className="text-xs font-bold text-[#38281F]">{g.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
