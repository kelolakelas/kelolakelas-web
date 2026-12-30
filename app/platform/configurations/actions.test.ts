import { beforeEach, describe, expect, it, vi } from 'vitest';

const cookiesMock = vi.fn();
const revalidatePathMock = vi.fn();
vi.mock('next/headers', () => ({ cookies: () => cookiesMock() }));
vi.mock('next/cache', () => ({ revalidatePath: (...args: unknown[]) => revalidatePathMock(...args) }));

import {
  createConfigurationVersion,
  rollbackConfigurationVersion,
  rotateSecretAction,
} from './actions';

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
  platform_factor_version: 1,
});

const tenantToken = makeJwt({
  user_id: 'u-2',
  is_platform_admin: false,
  is_parent: false,
  tenant_id: '11111111-1111-4111-8111-111111111111',
});

const parentToken = makeJwt({
  user_id: 'u-3',
  is_platform_admin: false,
  is_parent: true,
  tenant_id: '00000000-0000-0000-0000-000000000000',
});

const no2faPlatformToken = makeJwt({
  user_id: 'u-4',
  is_platform_admin: true,
  is_parent: false,
  tenant_id: '00000000-0000-0000-0000-000000000000',
  platform_factor_version: 0,
});

function jarWith(token?: string) {
  return { get: (name: string) => (name === 'auth_token' && token ? { value: token } : undefined) };
}

describe('platform configurations & secret rotation server actions', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    revalidatePathMock.mockReset();
    process.env.GATEWAY_API_URL = 'https://gateway.test';
    cookiesMock.mockResolvedValue(jarWith(platformToken));
  });

  it('rejects tenant, parent, and non-2FA platform accounts with 403', async () => {
    for (const token of [tenantToken, parentToken, no2faPlatformToken]) {
      cookiesMock.mockResolvedValue(jarWith(token));
      const form = new FormData();
      form.set('environment', 'dev-budget');
      form.set('application', 'api-gateway');
      form.set('key', 'RATE_LIMIT_REQUESTS');
      form.set('type', 'integer');
      form.set('apply_mode', 'restart-required');
      form.set('confirmed', 'true');
      form.set('expected_version', '0');
      form.set('value', '60');
      form.set('reason', 'penyesuaian');
      const res = await createConfigurationVersion({ status: 0, message: '' }, form);
      expect(res.status).toBe(403);

      const secForm = new FormData();
      secForm.set('environment', 'dev-budget');
      secForm.set('secret_key', 'jwt-secret');
      secForm.set('reason', 'rotasi rutin');
      secForm.set('secret_value', 'super-secret-value');
      const secRes = await rotateSecretAction({ status: 0, message: '' }, secForm);
      expect(secRes.status).toBe(403);
      expect(secRes.message).not.toContain('super-secret-value');
    }
  });

  it('requires explicit confirmation for restart-required config changes and handles 409 conflicts', async () => {
    const form = new FormData();
    form.set('environment', 'dev-budget');
    form.set('application', 'api-gateway');
    form.set('key', 'SERVER_WRITE_TIMEOUT_SECONDS');
    form.set('type', 'integer');
    form.set('apply_mode', 'restart-required');
    form.set('confirmed', 'false');
    form.set('expected_version', '1');
    form.set('value', '60');
    form.set('reason', 'uji konfirmasi');

    const unconfirmed = await createConfigurationVersion({ status: 0, message: '' }, form);
    expect(unconfirmed.status).toBe(400);

    form.set('confirmed', 'true');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'conflict' }), { status: 409 })));
    const conflict = await createConfigurationVersion({ status: 0, message: '' }, form);
    expect(conflict.status).toBe(409);
    expect(conflict.message).toContain('409');
  });

  it('never leaks secret plaintext in success or error results and rejects trailing newlines', async () => {
    const plaintext = 'ultra-secret-do-not-echo-999';
    const newlineForm = new FormData();
    newlineForm.set('environment', 'dev-budget');
    newlineForm.set('secret_key', 'jwt-secret');
    newlineForm.set('reason', 'rotasi kuartalan');
    newlineForm.set('secret_value', `${plaintext}\n`);

    const bad = await rotateSecretAction({ status: 0, message: '' }, newlineForm);
    expect(bad.status).toBe(400);
    expect(bad.message).not.toContain(plaintext);

    newlineForm.set('secret_value', plaintext);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'error', message: 'unconfigured' }), { status: 503 })));
    const unavailable = await rotateSecretAction({ status: 0, message: '' }, newlineForm);
    expect(unavailable.status).toBe(503);
    expect(unavailable.message).not.toContain(plaintext);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: 'success', data: { target_secret_version: '5' } }), {
          status: 201,
        })
      )
    );
    const ok = await rotateSecretAction({ status: 0, message: '' }, newlineForm);
    expect(ok.status).toBe(201);
    expect(ok.message).toContain('versi 5');
    expect(ok.message).not.toContain(plaintext);
    expect(revalidatePathMock).toHaveBeenCalledWith('/platform/configurations');
  });

  it('resolves last-known-good row id from history before recording rollback', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'success',
            data: {
              versions: [
                { id: 41, version: 2 },
                { id: 42, version: 3 },
              ],
              reports: [{ id: 10, version_id: 41, status: 'applied' }],
            },
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'success', data: {} }), { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    const form = new FormData();
    form.set('environment', 'dev-budget');
    form.set('application', 'academic');
    form.set('key', 'CATALOG_POLICY_CACHE_TTL_SECONDS');
    form.set('expected_version', '3');
    form.set('target_version', '2');
    form.set('reason', 'kembalikan ke versi stabil');

    const res = await rollbackConfigurationVersion({ status: 0, message: '' }, form);
    expect(res.status).toBe(201);
    const postBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body));
    expect(postBody.rollback_version_id).toBe(41);
  });
});
