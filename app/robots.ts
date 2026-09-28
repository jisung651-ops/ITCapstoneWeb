import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/go', '/my', '/notifications', '/login', '/auth/', '/pet/new'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
