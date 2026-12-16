import { NextResponse } from 'next/server';
import { buildLlmsFullTxt } from '@/lib/seo/discovery';

export const dynamic = 'force-static';

export async function GET() {
  const markdown = buildLlmsFullTxt();
  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
