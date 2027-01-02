import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/dashboard/tenant' }));
vi.mock('next/link', () => ({
  default: ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));
vi.mock('@/app/(auth)/logout/_components/LogoutButton', () => ({
  LogoutButton: () => <button type="submit">Keluar</button>,
}));

import { BrandLogo } from './BrandLogo';
import Home from '@/app/(public)/page';
import { PublicHeader } from '@/app/(public)/_components/PublicHeader';
import { AuthShell } from '@/app/(auth)/_components/AuthShell';
import { TenantSidebar } from '@/app/(dashboard)/dashboard/tenant/_components/TenantSidebar';
import { PlatformHeader } from '@/app/platform/_components/PlatformHeader';
import NotFound from '@/app/not-found';
import { RouteErrorState } from '@/app/_components/RouteErrorState';

describe('BrandLogo', () => {
  it('renders kelolakelas-logo.svg as decorative by default', () => {
    const html = renderToStaticMarkup(<BrandLogo />);

    expect(html).toContain('<img');
    expect(html).toContain('src="/kelolakelas-logo.svg"');
    expect(html).toContain('alt=""');
    expect(html).toContain('aria-hidden="true"');
  });

  it('renders custom alt text without aria-hidden when not decorative', () => {
    const html = renderToStaticMarkup(<BrandLogo decorative={false} alt="Logo KelolaKelas" />);

    expect(html).toContain('src="/kelolakelas-logo.svg"');
    expect(html).toContain('alt="Logo KelolaKelas"');
    expect(html).not.toContain('aria-hidden="true"');
  });
});

describe('Brand logo usage across shells and pages', () => {
  const cases: Array<[string, () => ReactNode]> = [
    ['Home', () => <Home />],
    ['PublicHeader', () => <PublicHeader session={null} />],
    ['AuthShell', () => <AuthShell><div>form</div></AuthShell>],
    ['TenantSidebar', () => <TenantSidebar items={[{ label: 'Overview', href: '/dashboard/tenant' }]} roleName="Owner" hasNavError={false} />],
    ['PlatformHeader', () => <PlatformHeader />],
    ['NotFound', () => <NotFound />],
    ['RouteErrorState (public)', () => <RouteErrorState title="Err" description="Desc" onRetry={() => {}} variant="public" />],
  ];

  it.each(cases)('%s uses kelolakelas-logo.svg without the K placeholder', (_name, renderFn) => {
    const html = renderToStaticMarkup(renderFn());

    expect(html).toContain('src="/kelolakelas-logo.svg"');
    expect(html).not.toContain('>K<');
  });
});
