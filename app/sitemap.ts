import type { MetadataRoute } from 'next';
import { getAllPetSlugs } from '@/lib/data';
import { GUIDES } from '@/lib/guides';
import { BREEDS } from '@/lib/breeds';
import { CELEB_PETS } from '@/lib/celebs';
import { absoluteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pets = await getAllPetSlugs();
  return [
    { url: absoluteUrl('/'), changeFrequency: 'hourly', priority: 1 },
    { url: absoluteUrl('/care'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/dogs'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/cats'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/dogs/breeds'), changeFrequency: 'weekly', priority: 0.8 },
    { url: absoluteUrl('/cats/breeds'), changeFrequency: 'weekly', priority: 0.8 },
    { url: absoluteUrl('/community'), changeFrequency: 'hourly', priority: 0.8 },
    { url: absoluteUrl('/celeb'), changeFrequency: 'weekly', priority: 0.8 },
    { url: absoluteUrl('/park'), changeFrequency: 'weekly', priority: 0.6 },
    { url: absoluteUrl('/ranking'), changeFrequency: 'daily', priority: 0.7 },
    { url: absoluteUrl('/challenges'), changeFrequency: 'daily', priority: 0.7 },
    { url: absoluteUrl('/privacy'), changeFrequency: 'yearly', priority: 0.3 },
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/guides/${g.slug}`), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...BREEDS.map((b) => ({
      url: absoluteUrl(`/${b.species === 'dog' ? 'dogs' : 'cats'}/breeds/${b.slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...CELEB_PETS.map((c) => ({ url: absoluteUrl(`/celeb/${c.slug}`), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...pets.map((p) => ({
      url: absoluteUrl(`/pet/${p.slug}`),
      lastModified: p.created_at,
      changeFrequency: 'daily' as const,
      priority: 0.6,
    })),
  ];
}
