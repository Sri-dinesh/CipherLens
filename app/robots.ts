import type { MetadataRoute } from 'next';
import { buildRobotsConfig } from '@/lib/seo/discovery';

export default function robots(): MetadataRoute.Robots {
  return buildRobotsConfig();
}
