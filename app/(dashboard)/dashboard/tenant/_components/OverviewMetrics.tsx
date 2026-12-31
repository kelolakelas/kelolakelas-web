import Link from 'next/link';
import { ChevronRight, Mail, ShieldCheck, Users } from 'lucide-react';
import { overviewAccess } from '../_lib/overview';
import {
  countActiveInvitations,
  getTenantInvitations,
  getTenantMembers,
  getTenantRoles,
} from '../members/_queries/queries';

interface MetricCardProps {
  title: string;
  value: string | number;
  description: string;
  actionLabel: string;
  href: string;
  iconBg: string;
  iconColor: string;
  icon: React.ReactNode;
}

function MetricCard({ title, value, description, actionLabel, href, iconBg, iconColor, icon }: MetricCardProps) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col justify-between rounded-2xl border border-[#dfe3d7] bg-white p-5 text-[#17231f] shadow-xs transition-all hover:border-[#486022]/60 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1] dark:hover:border-[#d9f25b]/60"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#4c5b47] dark:text-[#b4c4bc]">
          {title}
        </span>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <div className="text-3xl font-black tracking-tight tabular-nums text-[#17231f] dark:text-[#f2f5f1]">
          {value}
        </div>
        <p className="mt-1 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
          {description}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#486022] transition-transform group-hover:translate-x-0.5 dark:text-[#cbe65a]">
        <span>{actionLabel}</span>
        <ChevronRight size={14} aria-hidden="true" />
      </div>
    </Link>
  );
}

export async function OverviewMetrics({ permissions }: { permissions: readonly string[] }) {
  const access = overviewAccess(permissions);
  if (access.metricCount === 0) return null;
  const [membersRead, roles, invitationsRead] = await Promise.all([
    access.members ? getTenantMembers() : null,
    access.roles ? getTenantRoles() : null,
    access.invitations ? getTenantInvitations() : null,
  ]);

  const totalMembers = membersRead?.pagination.total_items ?? 0;
  // KEL-84: pending invitations come from the invitation list, counting only
  // unexpired ones. A forbidden or failed read shows "—" rather than a
  // misleading 0.
  const pendingInvitations =
    invitationsRead?.state === 'ok' ? countActiveInvitations(invitationsRead.invitations) : '—';
  const activeRoles = roles?.length ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {access.members && (
        <MetricCard
          title="Total Anggota"
          value={totalMembers}
          description="Anggota aktif di lembaga"
          actionLabel="Kelola anggota"
          href="/dashboard/tenant/members"
          iconBg="bg-[#eef3dd] dark:bg-[#24382c]"
          iconColor="text-[#486022] dark:text-[#d9f25b]"
          icon={<Users size={18} aria-hidden="true" />}
        />
      )}

      {access.roles && (
        <MetricCard
          title="Peran Aktif"
          value={activeRoles}
          description="Peran lembaga yang dikonfigurasi"
          actionLabel="Kelola peran"
          href="/dashboard/tenant/roles"
          iconBg="bg-[#e4efe9] dark:bg-[#1e352f]"
          iconColor="text-[#2f5246] dark:text-[#9cd4be]"
          icon={<ShieldCheck size={18} aria-hidden="true" />}
        />
      )}

      {access.invitations && (
        <MetricCard
          title="Undangan Tertunda"
          value={pendingInvitations}
          description="Undangan menunggu konfirmasi"
          actionLabel="Kelola undangan"
          href="/dashboard/tenant/members"
          iconBg="bg-[#fff3ca] dark:bg-[#3a3017]"
          iconColor="text-[#76520b] dark:text-[#f4d474]"
          icon={<Mail size={18} aria-hidden="true" />}
        />
      )}
    </div>
  );
}
