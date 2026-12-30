import {
  buildAndroidAssetLinks,
  createWellKnownJsonResponse,
} from '@/lib/well-known';

export const dynamic = 'force-dynamic';

export function GET() {
  return createWellKnownJsonResponse(buildAndroidAssetLinks(process.env), false);
}

export function HEAD() {
  return createWellKnownJsonResponse(buildAndroidAssetLinks(process.env), true);
}
