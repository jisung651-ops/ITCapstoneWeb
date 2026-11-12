import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BREEDS, breedBySlug, breedsBySpecies } from '@/lib/breeds';
import { BreedDetail } from '@/components/BreedDetail';
import { JsonLd } from '@/components/JsonLd';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

export function generateStaticParams() {
  return breedsBySpecies('dog').map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<'/dogs/breeds/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const breed = breedBySlug(slug);
  if (!breed || breed.species !== 'dog') return {};
  return {
    title: `${breed.name} 특징과 관리법`,
    description: breed.summary,
    alternates: { canonical: `/dogs/breeds/${breed.slug}` },
    openGraph: { type: 'article', title: breed.name, description: breed.summary },
  };
}

export default async function DogBreedPage({ params }: PageProps<'/dogs/breeds/[slug]'>) {
  const { slug } = await params;
  const breed = breedBySlug(slug);
  if (!breed || breed.species !== 'dog') notFound();

  const related = BREEDS.filter((b) => b.species === 'dog' && b.slug !== breed.slug).slice(0, 3);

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
              mainEntityOfPage: absoluteUrl(`/dogs/breeds/${breed.slug}`),
              image: absoluteUrl(`/dogs/breeds/${breed.slug}/opengraph-image`),
              publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: '홈', item: absoluteUrl('/') },
                { '@type': 'ListItem', position: 2, name: '강아지 품종 백과사전', item: absoluteUrl('/dogs/breeds') },
                { '@type': 'ListItem', position: 3, name: breed.name, item: absoluteUrl(`/dogs/breeds/${breed.slug}`) },
              ],
            },
          ],
        }}
      />
      <BreedDetail breed={breed} related={related} basePath="/dogs/breeds" hubHref="/dogs/breeds" hubLabel="강아지 품종 백과사전" />
    </>
  );
}
