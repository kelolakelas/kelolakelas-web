'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePendingScheduleRequestCount } from '@/components/PendingScheduleRequestProvider';
import { NavigationBadge } from '@/components/chat/NavigationBadge';
import { useChatUnreadCount } from '@/components/chat/ChatUnreadProvider';
import { LogoutButton } from '@/app/(auth)/logout/_components/LogoutButton';
import type { NavItem } from '../_constants/constants';
import { TENANT_NAV_ERROR_MESSAGE } from '../_lib/nav';
import { groupTenantNavItems, TenantNavIcon } from './TenantNavIcon';

export function TenantSidebar({
  items,
  roleName,
  hasNavError,
}: {
  items: readonly NavItem[];
  roleName: string | null;
  hasNavError: boolean;
}) {
  const pathname = usePathname();
  const unread = useChatUnreadCount();
  const pendingRequests = usePendingScheduleRequestCount();
  const groups = groupTenantNavItems(items);

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col border-r border-[#dfe3d7] bg-white dark:border-[#24342d] dark:bg-[#141f1b] z-30">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center gap-3 px-5 border-b border-[#eef0e9] dark:border-[#24342d]">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d9f25b] text-[#17231f] font-black text-base"
        >
          K
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-base font-bold tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1] truncate">
            KelolaKelas
          </span>
          <span className="text-[11px] font-bold text-[#486022] dark:text-[#cbe65a] uppercase tracking-wider">
            Portal Lembaga
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3" aria-label="Navigasi lembaga">
        {groups.map((group) => (
          <div key={group.label ?? 'default'} className="space-y-0.5">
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
                  className={`flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#486022] dark:focus-visible:outline-[#d9f25b] ${
                    isActive
                      ? 'bg-[#eef3dd] font-bold text-[#17231f] dark:bg-[#22352b] dark:text-[#d9f25b]'
                      : 'font-medium text-[#3c4b41] hover:bg-[#f4f6ef] hover:text-[#17231f] dark:text-[#c7d4cd] dark:hover:bg-[#1c2b25] dark:hover:text-[#f2f5f1]'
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

      {/* Pinned Footer / Account indicator */}
      <div className="shrink-0 p-3.5 border-t border-[#eef0e9] dark:border-[#24342d] bg-white dark:bg-[#141f1b]">
        {hasNavError && (
          <p role="alert" className="mb-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            {TENANT_NAV_ERROR_MESSAGE}
          </p>
        )}
        <div className="flex items-center gap-2.5 rounded-xl bg-[#f4f6ef] dark:bg-[#1c2b25] px-3 py-2">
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
          <LogoutButton className="flex min-h-10 w-full items-center justify-center rounded-xl border border-[#dfe3d7] bg-white px-3 text-sm font-semibold text-[#17231f] transition-colors hover:bg-[#f4f6ef] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1] dark:hover:bg-[#1c2b25]" />
        </div>
      </div>
    </aside>
  );
}
