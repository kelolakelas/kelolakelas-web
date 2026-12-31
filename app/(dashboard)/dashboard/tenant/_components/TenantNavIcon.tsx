import {
  BookOpen,
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  MessageSquare,
  ReceiptText,
  Settings,
  ShieldCheck,
  TicketPercent,
  Users,
  Wallet,
} from 'lucide-react';
import type { NavGroup, NavItem } from '../_constants/constants';

export function TenantNavIcon({ href }: { href: string }) {
  const props = { size: 18, 'aria-hidden': true as const, className: 'shrink-0' };
  switch (href) {
    case '/dashboard/tenant':
      return <LayoutDashboard {...props} />;
    case '/dashboard/tenant/classes':
      return <BookOpen {...props} />;
    case '/dashboard/tenant/sessions':
      return <CalendarCheck {...props} />;
    case '/dashboard/tenant/reports':
      return <FileText {...props} />;
    case '/dashboard/tenant/enrollments':
      return <ClipboardCheck {...props} />;
    case '/dashboard/tenant/schedule-requests':
      return <CalendarClock {...props} />;
    case '/dashboard/tenant/vouchers':
      return <TicketPercent {...props} />;
    case '/dashboard/tenant/transactions':
      return <ReceiptText {...props} />;
    case '/dashboard/tenant/finance':
      return <Wallet {...props} />;
    case '/dashboard/tenant/chat':
      return <MessageSquare {...props} />;
    case '/dashboard/tenant/members':
      return <Users {...props} />;
    case '/dashboard/tenant/roles':
      return <ShieldCheck {...props} />;
    case '/dashboard/tenant/settings':
      return <Settings {...props} />;
    default:
      return <LayoutDashboard {...props} />;
  }
}

export function groupTenantNavItems(items: readonly NavItem[]): Array<{ label: NavGroup | null; items: NavItem[] }> {
  const groups: Array<{ label: NavGroup | null; items: NavItem[] }> = [];
  for (const item of items) {
    const label = item.group ?? null;
    const existing = groups.find((g) => g.label === label);
    if (existing) existing.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}
