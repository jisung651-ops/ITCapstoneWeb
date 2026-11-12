import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BREEDS, breedBySlug, breedsBySpecies } from '@/lib/breeds';
import { BreedDetail } from '@/components/BreedDetail';
import { JsonLd } from '@/components/JsonLd';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

export function generateStaticParams() {
  return breedsBySpecies('cat').map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<'/cats/breeds/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const breed = breedBySlug(slug);
  if (!breed || breed.species !== 'cat') return {};
  return {
    title: `${breed.name} 특징과 관리법`,
    description: breed.summary,
    alternates: { canonical: `/cats/breeds/${breed.slug}` },
    openGraph: { type: 'article', title: breed.name, description: breed.summary },
  };
}

export default async function CatBreedPage({ params }: PageProps<'/cats/breeds/[slug]'>) {
  const { slug } = await params;
  const breed = breedBySlug(slug);
  if (!breed || breed.species !== 'cat') notFound();

  const related = BREEDS.filter((b) => b.species === 'cat' && b.slug !== breed.slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: `${breed.name} 특징과 관리법`,
              description: breed.summary,
              articleSection: '품종 백과사전',
              inLanguage: 'ko-KR',
              mainEntityOfPage: absoluteUrl(`/cats/breeds/${breed.slug}`),
              image: absoluteUrl(`/cats/breeds/${breed.slug}/opengraph-image`),
              publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: '홈', item: absoluteUrl('/') },
                { '@type': 'ListItem', position: 2, name: '고양이 품종 백과사전', item: absoluteUrl('/cats/breeds') },
                { '@type': 'ListItem', position: 3, name: breed.name, item: absoluteUrl(`/cats/breeds/${breed.slug}`) },
              ],
            },
          ],
        }}
      />
      <BreedDetail breed={breed} related={related} basePath="/cats/breeds" hubHref="/cats/breeds" hubLabel="고양이 품종 백과사전" />
    </>
  );
}
