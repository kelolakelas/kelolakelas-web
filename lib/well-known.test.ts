import { afterEach, describe, expect, it } from 'vitest';
import {
  GET as getAppleAppSiteAssociation,
  HEAD as headAppleAppSiteAssociation,
} from '@/app/.well-known/apple-app-site-association/route';
import {
  GET as getAndroidAssetLinks,
  HEAD as headAndroidAssetLinks,
} from '@/app/.well-known/assetlinks.json/route';
import {
  buildAndroidAssetLinks,
  buildAppleAppSiteAssociation,
} from './well-known';

const VALID_FINGERPRINT_A =
  'aa:bb:cc:dd:ee:ff:00:11:22:33:44:55:66:77:88:99:aa:bb:cc:dd:ee:ff:00:11:22:33:44:55:66:77:88:99';
const VALID_FINGERPRINT_B =
  '11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00';

const ENV_KEYS = [
  'IOS_TEAM_ID',
  'IOS_BUNDLE_ID',
  'ANDROID_PACKAGE_NAME',
  'ANDROID_SHA256_CERT_FINGERS',
] as const;

describe('well-known mobile association routes', () => {
  afterEach(() => {
    for (const key of ENV_KEYS) {
      delete process.env[key];
    }
  });

  describe('apple-app-site-association', () => {
    it('returns 200 JSON with allowlisted paths for GET and empty body for HEAD', async () => {
      process.env.IOS_TEAM_ID = 'ABCDE12345';
      process.env.IOS_BUNDLE_ID = 'com.kelolakelas.app';

      const getRes = getAppleAppSiteAssociation();
      expect(getRes.status).toBe(200);
      expect(getRes.headers.get('content-type')).toBe('application/json; charset=utf-8');
      expect(getRes.headers.get('location')).toBeNull();

      const body = await getRes.json();
      expect(body).toEqual({
        applinks: {
          apps: [],
          details: [
            {
              appID: 'ABCDE12345.com.kelolakelas.app',
              appIDs: ['ABCDE12345.com.kelolakelas.app'],
              paths: [
                '/reset-password*',
                '/invitations/*',
                '/dashboard/parent/enrollments*',
                '/dashboard/parent/chat*',
              ],
              components: [
                { '/': '/reset-password*' },
                { '/': '/invitations/*' },
                { '/': '/dashboard/parent/enrollments*' },
                { '/': '/dashboard/parent/chat*' },
              ],
            },
          ],
        },
      });

      const headRes = headAppleAppSiteAssociation();
      expect(headRes.status).toBe(200);
      expect(headRes.headers.get('content-type')).toBe('application/json; charset=utf-8');
      expect(await headRes.text()).toBe('');
    });

    it.each([
      {},
      { IOS_TEAM_ID: 'ABCDE12345' },
      { IOS_BUNDLE_ID: 'com.kelolakelas.app' },
      { IOS_TEAM_ID: 'short', IOS_BUNDLE_ID: 'com.kelolakelas.app' },
      { IOS_TEAM_ID: 'abcde12345', IOS_BUNDLE_ID: 'com.kelolakelas.app' },
      { IOS_TEAM_ID: 'ABCDE 1234', IOS_BUNDLE_ID: 'com.kelolakelas.app' },
      { IOS_TEAM_ID: 'ABCDE12345', IOS_BUNDLE_ID: 'invalidbundle' },
      { IOS_TEAM_ID: 'ABCDE12345', IOS_BUNDLE_ID: 'com.kelolakelas. app' },
    ])('fails closed with null/404 for incomplete or invalid env %j', async (env) => {
      expect(buildAppleAppSiteAssociation(env)).toBeNull();
      Object.assign(process.env, env);
      const res = getAppleAppSiteAssociation();
      expect(res.status).toBe(404);
      expect(await res.text()).toBe('');
    });
  });

  describe('assetlinks.json', () => {
    it('supports a single fingerprint and normalizes case', async () => {
      process.env.ANDROID_PACKAGE_NAME = 'com.kelolakelas.app';
      process.env.ANDROID_SHA256_CERT_FINGERS = `  ${VALID_FINGERPRINT_A}  `;

      const res = getAndroidAssetLinks();
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8');
      expect(res.headers.get('location')).toBeNull();
      expect(await res.json()).toEqual([
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: 'com.kelolakelas.app',
            sha256_cert_fingerprints: [VALID_FINGERPRINT_A.toUpperCase()],
          },
        },
      ]);
    });

    it('supports multiple comma-separated fingerprints, trims whitespace, and deduplicates', async () => {
      process.env.ANDROID_PACKAGE_NAME = 'com.kelolakelas.app';
      process.env.ANDROID_SHA256_CERT_FINGERS =
        ` ${VALID_FINGERPRINT_A} , ${VALID_FINGERPRINT_B}, ${VALID_FINGERPRINT_A.toUpperCase()} `;

      const getRes = getAndroidAssetLinks();
      expect(getRes.status).toBe(200);
      expect(await getRes.json()).toEqual([
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: 'com.kelolakelas.app',
            sha256_cert_fingerprints: [VALID_FINGERPRINT_A.toUpperCase(), VALID_FINGERPRINT_B],
          },
        },
      ]);

      const headRes = headAndroidAssetLinks();
      expect(headRes.status).toBe(200);
      expect(headRes.headers.get('content-type')).toBe('application/json; charset=utf-8');
      expect(await headRes.text()).toBe('');
    });

    it.each([
      {},
      { ANDROID_PACKAGE_NAME: 'com.kelolakelas.app' },
      { ANDROID_SHA256_CERT_FINGERS: VALID_FINGERPRINT_B },
      { ANDROID_PACKAGE_NAME: 'com.kelolakelas.app', ANDROID_SHA256_CERT_FINGERS: '   ' },
      {
        ANDROID_PACKAGE_NAME: 'com.kelolakelas.app',
        ANDROID_SHA256_CERT_FINGERS: `${VALID_FINGERPRINT_B},`,
      },
      {
        ANDROID_PACKAGE_NAME: 'com.kelolakelas.app',
        ANDROID_SHA256_CERT_FINGERS: 'not-a-fingerprint',
      },
      {
        ANDROID_PACKAGE_NAME: 'invalidpackage',
        ANDROID_SHA256_CERT_FINGERS: VALID_FINGERPRINT_B,
      },
    ])('fails closed with null/404 for incomplete or invalid env %j', async (env) => {
      expect(buildAndroidAssetLinks(env)).toBeNull();
      Object.assign(process.env, env);
      const res = getAndroidAssetLinks();
      expect(res.status).toBe(404);
      expect(await res.text()).toBe('');
    });
  });
});
