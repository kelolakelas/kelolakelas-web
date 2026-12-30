import {
  buildAppleAppSiteAssociation,
  createWellKnownJsonResponse,
} from '@/lib/well-known';

export const dynamic = 'force-dynamic';

export function GET() {
  return createWellKnownJsonResponse(buildAppleAppSiteAssociation(process.env), false);
}

export function HEAD() {
  return createWellKnownJsonResponse(buildAppleAppSiteAssociation(process.env), true);
}
