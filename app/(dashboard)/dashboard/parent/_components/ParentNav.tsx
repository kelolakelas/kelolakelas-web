'use client';

import Link from 'next/link';
import { NavigationBadge } from '@/components/chat/NavigationBadge';
import { useChatUnreadCount } from '@/components/chat/ChatUnreadProvider';
import { usePathname } from 'next/navigation';
import { PARENT_NAV_ITEMS } from '../_lib/nav';

function isActive(current: string, href: string): boolean {
  if (current === href) return true;
  if (href === '/dashboard/parent/enrollments') return false;
  return current.startsWith(`${href}/`);
}

export function ParentNavLinks({ variant = 'both' }: { variant?: 'desktop' | 'mobile' | 'both' }) {
  const unread = useChatUnreadCount();
  const current = usePathname() ?? '';
  return (
    <>
      {(variant === 'desktop' || variant === 'both') && (
        <nav aria-label="Navigasi parent" className="hidden items-center gap-1 md:flex">
          {PARENT_NAV_ITEMS.map((item) => {
            const active = isActive(current, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] ${
                  active
                    ? 'bg-[#17231f] text-[#f8f7f3]'
                    : 'text-[#365047] hover:bg-[#eef4e8]'
                }`}
              >
                <span>{item.label}</span>
                {item.href === '/dashboard/parent/chat' && <NavigationBadge count={unread} />}
              </Link>
            );
          })}
        </nav>
      )}
      {(variant === 'mobile' || variant === 'both') && (
        <nav aria-label="Navigasi parent" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:hidden">
          {PARENT_NAV_ITEMS.map((item) => {
            const active = isActive(current, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-center text-sm font-bold transition-colors ${
                  active
                    ? 'border-[#17231f] bg-[#17231f] text-[#f8f7f3]'
                    : 'border-[#dfe3d7] bg-[#f8f7f3] text-[#17231f] hover:bg-[#eef4e8]'
                }`}
              >
                <span>{item.label}</span>
                {item.href === '/dashboard/parent/chat' && <NavigationBadge count={unread} />}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
