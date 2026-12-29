import type { MetadataRoute } from 'next';
import { getVerifiedInfluences, getVerifiedWorks } from '@/data/continuum';
import { SNAPSHOT_ESSAYS } from '@/lib/essays';

const BASE_URL = 'https://ericdominici.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    {
      url: `${BASE_URL}/obras`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];

  const workRoutes: MetadataRoute.Sitemap = getVerifiedWorks().map((work) => ({
    url: `${BASE_URL}/obras/${work.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const essayRoutes: MetadataRoute.Sitemap = SNAPSHOT_ESSAYS.map((essay) => ({
    url: `${BASE_URL}/escritos/${essay.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const influenceRoutes: MetadataRoute.Sitemap = getVerifiedInfluences().map(
    (lens) => ({
      url: `${BASE_URL}/influencias/${lens.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    }),
  );

  return [...staticRoutes, ...workRoutes, ...essayRoutes, ...influenceRoutes];
}
