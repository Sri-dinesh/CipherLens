import type { MetadataRoute } from 'next';
import { buildSitemapEntries } from '@/lib/seo/discovery';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries();
}
