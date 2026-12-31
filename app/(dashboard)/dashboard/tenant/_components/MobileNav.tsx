'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePendingScheduleRequestCount } from '@/components/PendingScheduleRequestProvider';
import { NavigationBadge } from '@/components/chat/NavigationBadge';
import { useChatUnreadCount } from '@/components/chat/ChatUnreadProvider';
import { ModalDialog } from '@/components/ModalDialog';
import { LogoutButton } from '@/app/(auth)/logout/_components/LogoutButton';
import type { NavItem } from '../_constants/constants';
import { TENANT_NAV_ERROR_MESSAGE } from '../_lib/nav';
import { groupTenantNavItems, TenantNavIcon } from './TenantNavIcon';

export function MobileNav({
  items,
  roleName,
  hasNavError,
}: {
  items: readonly NavItem[];
  roleName: string | null;
  hasNavError: boolean;
}) {
  const pathname = usePathname();

  // Remount the stateful drawer when the route changes so navigation always
  // closes it without synchronously updating state from an effect.
  return <MobileNavContent key={pathname} pathname={pathname} items={items} roleName={roleName} hasNavError={hasNavError} />;
}

function MobileNavContent({
  pathname,
  items,
  roleName,
  hasNavError,
}: {
  pathname: string;
  items: readonly NavItem[];
  roleName: string | null;
  hasNavError: boolean;
}) {
  const unread = useChatUnreadCount();
  const pendingRequests = usePendingScheduleRequestCount();
  const [isOpen, setIsOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const groups = groupTenantNavItems(items);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) setIsOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-[#dfe3d7] bg-white px-4 dark:border-[#24342d] dark:bg-[#141f1b] md:hidden">
      {/* Brand Logo & Name */}
      <Link href="/dashboard/tenant" className="flex min-h-[44px] items-center gap-2.5">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d9f25b] text-[#17231f] font-black text-base"
        >
          K
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
            KelolaKelas
          </span>
          <span className="text-[10px] font-bold text-[#486022] dark:text-[#cbe65a] uppercase tracking-wider">
            Portal Lembaga
          </span>
        </div>
      </Link>

      {/* Hamburger Menu Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        ref={toggle}
        aria-expanded={isOpen}
        aria-label="Toggle navigation menu"
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] text-[#17231f] transition-colors hover:bg-[#e9eddf] dark:border-[#2f433a] dark:bg-[#1c2b25] dark:text-[#f2f5f1] dark:hover:bg-[#24342d]"
      >
        {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>

      {/* Slide-out Mobile Drawer */}
      {isOpen && (
        <ModalDialog label="Tenant navigation menu" layout="drawer" onClose={() => setIsOpen(false)} dismissOnBackdrop>
          <div className="relative flex w-4/5 max-w-xs flex-col border-r border-[#dfe3d7] bg-white shadow-2xl z-10 dark:border-[#24342d] dark:bg-[#141f1b]">
            <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-[#eef0e9] dark:border-[#24342d]">
              <span className="text-sm font-bold text-[#17231f] dark:text-[#f2f5f1]">Navigasi</span>
              <button
                type="button"
                autoFocus
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#4c5b47] hover:bg-[#f4f6ef] dark:text-[#b4c4bc] dark:hover:bg-[#1c2b25]"
                aria-label="Tutup menu"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Navigasi lembaga">
              {groups.map((group) => (
                <div key={group.label ?? 'default'} className="space-y-1">
                  {group.label && group.label !== 'Utama' && (
                    <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5c6d56] dark:text-[#8fa399]">
                      {group.label}
                    </p>
                  )}
                  {group.items.map((item) => {
                    const isActive =
                      item.href === '/dashboard/tenant'
                        ? pathname === '/dashboard/tenant'
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                          isActive
                            ? 'bg-[#eef3dd] font-bold text-[#17231f] dark:bg-[#22352b] dark:text-[#d9f25b]'
                            : 'font-medium text-[#3c4b41] hover:bg-[#f4f6ef] dark:text-[#c7d4cd] dark:hover:bg-[#1c2b25]'
                        }`}
                      >
                        <TenantNavIcon href={item.href} />
                        <span className="truncate">{item.label}</span>
                        {item.href === '/dashboard/tenant/chat' && <NavigationBadge count={unread} />}
                        {item.href === '/dashboard/tenant/schedule-requests' && (
                          <NavigationBadge count={pendingRequests} label="permintaan jadwal menunggu" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="shrink-0 p-4 border-t border-[#eef0e9] dark:border-[#24342d]">
              {hasNavError && (
                <p role="alert" className="mb-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                  {TENANT_NAV_ERROR_MESSAGE}
                </p>
              )}
              <div className="flex items-center gap-3 rounded-xl bg-[#f4f6ef] dark:bg-[#1c2b25] p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d9f25b] text-[#17231f] font-bold text-xs">
                  {roleName ? roleName.slice(0, 2).toUpperCase() : 'TN'}
                </div>
                <div className="flex flex-col min-w-0">
                  {/* KEL-171: no static "Tenant Member" subtitle. The role name above
                      already comes from the caller's own membership. */}
                  <span className="text-xs font-bold text-[#17231f] dark:text-[#f2f5f1] truncate">
                    {roleName ?? 'Tenant'}
                  </span>
                </div>
              </div>
              <div className="mt-2">
                <LogoutButton className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#dfe3d7] bg-white px-3 text-sm font-semibold text-[#17231f] transition-colors hover:bg-[#f4f6ef] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1] dark:hover:bg-[#1c2b25]" />
              </div>
            </div>
          </div>
        </ModalDialog>
      )}
    </header>
  );
}
