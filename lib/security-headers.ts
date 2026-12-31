/**
 * App-owned baseline security headers.
 *
 * Ownership: the Next.js app itself emits these headers through `headers()`
 * in `next.config.ts` (`source: '/:path*'`), so every app response — normal
 * pages, API-less routes, and error responses such as the branded 404 — carries
 * the same baseline. The edge/CDN layer MUST NOT add, strip, or override them:
 * adding the same header at the edge would produce duplicate response headers
 * (config headers are always emitted), while stripping would silently drop the
 * baseline. `proxy.ts` stays auth/routing-only on purpose — its matcher skips
 * `_next/static`, `_next/image`, `api/`, and public assets, so headers set
 * there would miss exactly those paths.
 *
 * How to verify without any edge in front:
 *   1. `npm run build`, then start the app directly (`npm run start`).
 *   2. `curl -sI http://localhost:<port>/` (real 200) and
 *      `curl -sI http://localhost:<port>/tidak-ada-seperti-ini` (real 404).
 *   3. Both responses must carry `X-Content-Type-Options: nosniff`,
 *      `Referrer-Policy: strict-origin-when-cross-origin`,
 *      `X-Frame-Options: DENY`,
 *      `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`,
 *      `Cross-Origin-Opener-Policy: same-origin`, and enforcing
 *      `Content-Security-Policy` (without `Content-Security-Policy-Report-Only`).
 *
 * Enforcing CSP inventory — sources the web app uses:
 * - scripts: Next.js/React hydration runtime and the landing JSON-LD block
 *   require `'unsafe-inline'` when pages remain statically generated without
 *   per-request nonces. Development mode also adds `'unsafe-eval'` for React
 *   error stack reconstruction.
 * - styles: Tailwind and Next.js (`experimental.inlineCss`) emit inline
 *   `<style>` blocks, covered by `'unsafe-inline'`.
 * - images: `img-src 'self' data: blob:` because QRIS codes render from
 *   `data:` URLs (`lib/pay-qr.ts` -> `<img src={qrImage}>`) and browser previews
 *   may use `blob:` URLs.
 * - fonts: `next/font/google` (Geist) is self-hosted by the build, so
 *   `font-src 'self'` covers it with no external font host.
 * - network from the browser: the chat WebSocket (`NEXT_PUBLIC_CHAT_WS_URL`,
 *   `lib/chat.ts`) is allowlisted dynamically when configured with a valid
 *   `ws:` or `wss:` origin without credentials. The gateway is called
 *   server-side only, never from the browser.
 * - payment: hosted checkout is a top-level navigation through an anchor
 *   (`target="_blank"`, `checkout_session_url` / provider `app_url`), never a
 *   fetch, form POST to the provider, or iframe — so no provider host needs an
 *   allowlist entry, and `form-action 'self'` stays safe. No `<iframe>` exists
 *   anywhere, so `frame-src 'none'` together with `X-Frame-Options: DENY` and
 *   `frame-ancestors 'none'` denies framing.
 *
 * Deliberately omitted:
 * - `upgrade-insecure-requests`: would break local `npm run start` over HTTP.
 * - `require-trusted-types-for 'script'`: incompatible with Next.js/React
 *   runtime without a dedicated Trusted Types policy.
 */

export const BASELINE_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
] as const;

export const CSP_HEADER_NAME = 'Content-Security-Policy';

export type SecurityHeaderOptions = {
  isDev?: boolean;
  chatWsUrl?: string;
};

/**
 * Extracts a `ws:` or `wss:` origin for CSP `connect-src`.
 * Returns `${url.protocol}//${url.host}` rather than `url.origin` because
 * WHATWG `URL.origin` maps `ws:`/`wss:` to `http:`/`https:`.
 */
function parseChatWsOrigin(value: string | undefined): string | null {
  const candidate = value?.trim();
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'ws:' && url.protocol !== 'wss:') return null;
    if (url.username || url.password) return null;
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

/**
 * Enforcing CSP value. Single line (no folding): newlines inside a header
 * value would be rejected or mangled by servers and intermediaries.
 */
export function buildCsp(options?: SecurityHeaderOptions): string {
  const isDev = options?.isDev ?? process.env.NODE_ENV === 'development';
  const chatWsUrl = options && 'chatWsUrl' in options ? options.chatWsUrl : process.env.NEXT_PUBLIC_CHAT_WS_URL;
  const chatWsOrigin = parseChatWsOrigin(chatWsUrl);

  const scriptSrc = isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self' 'unsafe-inline'";
  const connectSrc = chatWsOrigin ? `connect-src 'self' ${chatWsOrigin}` : "connect-src 'self'";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    connectSrc,
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

/** Full app-owned header list wired into `next.config.ts` `headers()`. */
export function appSecurityHeaders(options?: SecurityHeaderOptions): Array<{ key: string; value: string }> {
  return [
    ...BASELINE_HEADERS.map(({ key, value }) => ({ key, value })),
    { key: CSP_HEADER_NAME, value: buildCsp(options) },
  ];
}
