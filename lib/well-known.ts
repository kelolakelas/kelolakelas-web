const IOS_TEAM_ID_RE = /^[A-Z0-9]{10}$/;
const IOS_BUNDLE_ID_RE = /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
const ANDROID_PACKAGE_NAME_RE = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/;
const SHA256_FINGERPRINT_RE = /^([0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}$/;

const IOS_ALLOWED_PATHS = [
  '/reset-password*',
  '/invitations/*',
  '/dashboard/parent/enrollments*',
  '/dashboard/parent/chat*',
] as const;

export type WellKnownEnv = Readonly<Record<string, string | undefined>>;

export type AppleAppSiteAssociation = {
  applinks: {
    apps: [];
    details: Array<{
      appID: string;
      appIDs: string[];
      paths: string[];
      components: Array<{ '/': string }>;
    }>;
  };
};

export type AndroidAssetLinkStatement = {
  relation: ['delegate_permission/common.handle_all_urls'];
  target: {
    namespace: 'android_app';
    package_name: string;
    sha256_cert_fingerprints: string[];
  };
};

function readValidatedEnv(value: string | undefined, pattern: RegExp): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || !pattern.test(trimmed)) return null;
  return trimmed;
}

function parseFingerprints(raw: string | undefined): string[] | null {
  if (typeof raw !== 'string') return null;
  const trimmedRaw = raw.trim();
  if (!trimmedRaw) return null;

  const seen = new Set<string>();
  const fingerprints: string[] = [];

  for (const part of trimmedRaw.split(',')) {
    const candidate = part.trim();
    if (!candidate || !SHA256_FINGERPRINT_RE.test(candidate)) {
      return null;
    }
    const normalized = candidate.toUpperCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      fingerprints.push(normalized);
    }
  }

  return fingerprints.length > 0 ? fingerprints : null;
}

export function buildAppleAppSiteAssociation(
  env: WellKnownEnv = process.env
): AppleAppSiteAssociation | null {
  const teamId = readValidatedEnv(env.IOS_TEAM_ID, IOS_TEAM_ID_RE);
  const bundleId = readValidatedEnv(env.IOS_BUNDLE_ID, IOS_BUNDLE_ID_RE);
  if (!teamId || !bundleId) return null;

  const appId = `${teamId}.${bundleId}`;
  return {
    applinks: {
      apps: [],
      details: [
        {
          appID: appId,
          appIDs: [appId],
          paths: [...IOS_ALLOWED_PATHS],
          components: IOS_ALLOWED_PATHS.map((path) => ({ '/': path })),
        },
      ],
    },
  };
}

export function buildAndroidAssetLinks(
  env: WellKnownEnv = process.env
): AndroidAssetLinkStatement[] | null {
  const packageName = readValidatedEnv(env.ANDROID_PACKAGE_NAME, ANDROID_PACKAGE_NAME_RE);
  const fingerprints = parseFingerprints(env.ANDROID_SHA256_CERT_FINGERS);
  if (!packageName || !fingerprints) return null;

  return [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];
}

export function createWellKnownJsonResponse(payload: object | null, headOnly = false): Response {
  if (payload === null) {
    return new Response(null, {
      status: 404,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(headOnly ? null : JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
