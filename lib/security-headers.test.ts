import { describe, expect, it } from 'vitest';
import { appSecurityHeaders, BASELINE_HEADERS, buildCsp, CSP_HEADER_NAME } from './security-headers';

describe('app-owned baseline security headers', () => {
  it('emits the nosniff/referrer/frame/HSTS/COOP baseline', () => {
    const headers = appSecurityHeaders({ isDev: false, chatWsUrl: undefined });
    const byKey = new Map(headers.map((header) => [header.key, header.value]));

    expect(byKey.get('X-Content-Type-Options')).toBe('nosniff');
    expect(byKey.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(byKey.get('X-Frame-Options')).toBe('DENY');
    expect(byKey.get('Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains; preload');
    expect(byKey.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
  });

  it('emits each header exactly once so the edge cannot double up', () => {
    const keys = appSecurityHeaders().map((header) => header.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it('carries an enforcing CSP and drops report-only', () => {
    const options = { isDev: false, chatWsUrl: undefined };
    const headers = appSecurityHeaders(options);
    const byKey = new Map(headers.map((header) => [header.key, header.value]));

    expect(byKey.get(CSP_HEADER_NAME)).toBe(buildCsp(options));
    expect(byKey.has('Content-Security-Policy-Report-Only')).toBe(false);
  });

  it('includes unsafe-eval only in development mode', () => {
    const prodCsp = buildCsp({ isDev: false, chatWsUrl: undefined });
    const devCsp = buildCsp({ isDev: true, chatWsUrl: undefined });

    expect(prodCsp).toContain("script-src 'self' 'unsafe-inline'");
    expect(prodCsp).not.toContain("'unsafe-eval'");
    expect(devCsp).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
  });

  it('allowlists only valid credential-free ws/wss chat origins in connect-src', () => {
    expect(buildCsp({ isDev: false, chatWsUrl: 'wss://api.kelolakelas.com' })).toContain(
      "connect-src 'self' wss://api.kelolakelas.com"
    );
    expect(buildCsp({ isDev: false, chatWsUrl: 'ws://localhost:8000' })).toContain(
      "connect-src 'self' ws://localhost:8000"
    );
    expect(buildCsp({ isDev: false, chatWsUrl: undefined })).toContain("connect-src 'self';");
    expect(buildCsp({ isDev: false, chatWsUrl: 'https://api.kelolakelas.com' })).toContain("connect-src 'self';");
    expect(buildCsp({ isDev: false, chatWsUrl: 'not-a-url' })).toContain("connect-src 'self';");
    expect(buildCsp({ isDev: false, chatWsUrl: 'wss://user:pass@api.kelolakelas.com' })).toContain(
      "connect-src 'self';"
    );
  });

  it('keeps frame denial consistent between the header and the CSP', () => {
    const byKey = new Map(appSecurityHeaders({ isDev: false }).map((header) => [header.key, header.value]));

    expect(byKey.get('X-Frame-Options')).toBe('DENY');
    expect(buildCsp({ isDev: false })).toContain("frame-ancestors 'none'");
  });

  it('covers the Next.js/payment inventory', () => {
    const csp = buildCsp({ isDev: false, chatWsUrl: undefined });

    // QRIS codes render from data: URLs (lib/pay-qr.ts) and previews may use blob:.
    expect(csp).toContain("img-src 'self' data: blob:");
    // Hosted checkout is a top-level anchor navigation, never a frame.
    expect(csp).toContain("frame-src 'none'");
    // Every form posts back to the app as a Server Action.
    expect(csp).toContain("form-action 'self'");
    // No plugin/object embeds anywhere.
    expect(csp).toContain("object-src 'none'");
    // Local HTTP `next start` must keep working.
    expect(csp).not.toContain('upgrade-insecure-requests');
    expect(csp).not.toContain('require-trusted-types-for');
  });

  it('emits the CSP as a single line without folding whitespace', () => {
    const csp = buildCsp({ isDev: false, chatWsUrl: 'wss://api.kelolakelas.com' });

    expect(csp).not.toMatch(/[\r\n\t]/);
    expect(csp).not.toContain('  ');
    for (const directive of csp.split('; ')) {
      expect(directive.trim()).toBe(directive);
    }
  });

  it('keeps the exported baseline in sync with the wired headers', () => {
    const byKey = new Map(appSecurityHeaders().map((header) => [header.key, header.value]));

    for (const { key, value } of BASELINE_HEADERS) {
      expect(byKey.get(key)).toBe(value);
    }
  });
});
