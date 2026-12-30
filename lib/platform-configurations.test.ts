import { beforeEach, describe, expect, it, vi } from 'vitest';

const cookiesMock = vi.fn();
vi.mock('next/headers', () => ({ cookies: () => cookiesMock() }));

import {
  normalizeConfigEnvironment,
  readPlatformConfigurations,
  readPlatformSecrets,
} from './platform-configurations';

function makeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  return `${b64({ alg: 'HS256' })}.${b64(payload)}.sig`;
}

const platformToken = makeJwt({
  user_id: 'u-1',
  is_platform_admin: true,
  is_parent: false,
  tenant_id: '00000000-0000-0000-0000-000000000000',
  platform_factor_version: 2,
});

const tenantToken = makeJwt({
  user_id: 'u-2',
  is_platform_admin: false,
  is_parent: false,
  tenant_id: '11111111-1111-4111-8111-111111111111',
});

function jarWith(token?: string) {
  return { get: (name: string) => (name === 'auth_token' && token ? { value: token } : undefined) };
}

describe('platform-configurations helpers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.GATEWAY_API_URL = 'https://gateway.test';
  });

  it('normalizes allowed environments and defaults unknown values to dev-budget', () => {
    expect(normalizeConfigEnvironment('staging')).toBe('staging');
    expect(normalizeConfigEnvironment('production')).toBe('production');
    expect(normalizeConfigEnvironment('platform')).toBe('platform');
    expect(normalizeConfigEnvironment('unknown')).toBe('dev-budget');
    expect(normalizeConfigEnvironment(undefined)).toBe('dev-budget');
  });

  it('returns 401 without session and 403 for tenant accounts', async () => {
    cookiesMock.mockResolvedValue(jarWith(undefined));
    expect((await readPlatformConfigurations('dev-budget')).status).toBe(401);
    expect((await readPlatformSecrets('dev-budget')).status).toBe(401);

    cookiesMock.mockResolvedValue(jarWith(tenantToken));
    expect((await readPlatformConfigurations('dev-budget')).status).toBe(403);
    expect((await readPlatformSecrets('dev-budget')).status).toBe(403);
  });

  it('returns inventory data for verified platform admins', async () => {
    cookiesMock.mockResolvedValue(jarWith(platformToken));
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ status: 'success', data: { configurations: [] } }), { status: 200 })
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ status: 'success', data: { integration_configured: true, secrets: [] } }),
            { status: 200 }
          )
        )
    );

    const cfg = await readPlatformConfigurations('dev-budget');
    expect(cfg.status).toBe(200);
    expect(cfg.configurations).toEqual([]);

    const sec = await readPlatformSecrets('dev-budget');
    expect(sec.status).toBe(200);
    expect(sec.integration_configured).toBe(true);
    expect(sec.secrets).toEqual([]);
  });
});
