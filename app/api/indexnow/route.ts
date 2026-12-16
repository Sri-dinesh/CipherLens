import { NextRequest, NextResponse } from 'next/server';
import { getSiteUrl, isPreviewDeployment } from '@/lib/seo/siteConfig';

/**
 * Optional IndexNow submission endpoint for manual/CI usage after production deploys.
 * Requires INDEXNOW_KEY and INDEXNOW_ADMIN_SECRET environment variables.
 */
export async function POST(req: NextRequest) {
  if (isPreviewDeployment()) {
    return NextResponse.json(
      { error: 'IndexNow submissions are disabled on preview/staging deployments.' },
      { status: 403 }
    );
  }

  const indexNowKey = process.env.INDEXNOW_KEY?.trim();
  const adminSecret = process.env.INDEXNOW_ADMIN_SECRET?.trim();
  if (!indexNowKey || !adminSecret) {
    return NextResponse.json(
      {
        error:
          'IndexNow is not configured. Set INDEXNOW_KEY and INDEXNOW_ADMIN_SECRET in production environment variables.',
      },
      { status: 501 }
    );
  }

  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${adminSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { urls?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!Array.isArray(body.urls) || body.urls.length === 0 || body.urls.length > 100) {
    return NextResponse.json(
      { error: 'Provide a non-empty urls array (max 100 URLs per request).' },
      { status: 400 }
    );
  }

  const origin = getSiteUrl();
  const host = new URL(origin).host;
  const keyLocation = process.env.INDEXNOW_KEY_LOCATION?.trim() || `${origin}/${indexNowKey}.txt`;

  const sanitizedUrls = body.urls
    .filter((u): u is string => typeof u === 'string')
    .filter((u) => {
      try {
        return new URL(u).origin === origin;
      } catch {
        return false;
      }
    });

  if (sanitizedUrls.length === 0) {
    return NextResponse.json(
      { error: `All submitted URLs must match the canonical host (${origin}).` },
      { status: 400 }
    );
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key: indexNowKey,
      keyLocation,
      urlList: sanitizedUrls,
    }),
  });

  return NextResponse.json(
    {
      submitted: sanitizedUrls.length,
      indexNowStatus: response.status,
    },
    { status: response.ok ? 200 : 502 }
  );
}
