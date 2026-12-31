import type { Metadata } from 'next';
import { readTenantNav } from '../_queries/membership';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import Link from 'next/link';
import { getUserIdFromToken } from '@/lib/auth-session';
import { InviteMemberModal } from './_components/InviteMemberModal';
import { OwnerAccountRequests } from './_components/OwnerAccountRequests';
import { MembersSkeleton } from './_components/MembersSkeleton';
import { MembersTable } from './_components/MembersTable';
import { PendingInvitations, PendingInvitationsSkeleton } from './_components/PendingInvitations';
import {
  getTenantInvitations,
  getTenantMembers,
  getTenantRoles,
  type TenantInvitationsRead,
} from './_queries/queries';
import type { Role } from './_schemas/schema';
import { memberPageHref, parseMemberPage } from './_lib/schema';

export const metadata: Metadata = {
  title: 'Anggota - KelolaKelas',
  description:
    'Kelola anggota aktif lembaga, atur peran, dan kirim undangan email.',
  alternates: {
    canonical: '/dashboard/tenant/members',
  },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function MembersContent({ searchParams }: Props) {
  const nav = await readTenantNav();
  if (nav.state !== 'ok' || !nav.membership.permissions.includes('member:read')) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
      >
        Akses ditolak
      </section>
    );
  }
  const canReadRoles = nav.membership.permissions.includes('role:read');
  const params = await searchParams;
  const requestedPage = parseMemberPage(params);
  // Started before the members read and awaited inside its own Suspense
  // boundary, so a slow, forbidden or failed invitation read never delays or
  // breaks the members table (KEL-84).
  const invitationsRead = getTenantInvitations();
  const [initialMembersRead, roles] = await Promise.all([
    getTenantMembers(requestedPage),
    canReadRoles ? getTenantRoles() : Promise.resolve([]),
  ]);
  const page =
    initialMembersRead.pagination.total_pages > 0 &&
    requestedPage > initialMembersRead.pagination.total_pages
      ? 1
      : requestedPage;
  const membersRead = page === requestedPage
    ? initialMembersRead
    : await getTenantMembers(page);
  const currentUserId = getUserIdFromToken(
    (await cookies()).get(process.env.AUTH_COOKIE_NAME || 'auth_token')?.value
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#dfe3d7] dark:border-[#24342d]">
        <div>
          <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
            Manajemen Anggota
          </h1>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Lihat anggota tim aktif, atur peran dan izin akses, serta kirim undangan email.
          </p>
        </div>

        <InviteMemberModal roles={roles} />
      </div>

      {/* Members Table & Mobile Card View (above the fold!) */}
      <MembersTable members={membersRead.members} roles={roles} currentUserId={currentUserId} />

      {membersRead.pagination.total_pages > 1 && (
        <nav
          className="flex items-center justify-between pt-2"
          aria-label="Halaman anggota"
        >
          {page > 1 ? (
            <Link
              href={memberPageHref(page - 1)}
              className="inline-flex min-h-[44px] items-center text-sm font-bold text-[#486022] hover:underline dark:text-[#cbe65a]"
            >
              ← Sebelumnya
            </Link>
          ) : (
            <span />
          )}

          <span className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
            Halaman {page} dari {membersRead.pagination.total_pages}
          </span>

          {page < membersRead.pagination.total_pages ? (
            <Link
              href={memberPageHref(page + 1)}
              className="inline-flex min-h-[44px] items-center text-sm font-bold text-[#486022] hover:underline dark:text-[#cbe65a]"
            >
              Berikutnya →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      <Suspense fallback={<PendingInvitationsSkeleton />}>
        <PendingInvitationsContent read={invitationsRead} roles={roles} />
      </Suspense>

      {/* Secondary Creator-only workflow placed below member directory */}
      <Suspense fallback={null}>
        <OwnerAccountRequests />
      </Suspense>
    </div>
  );
}

async function PendingInvitationsContent({
  read,
  roles,
}: {
  read: Promise<TenantInvitationsRead>;
  roles: Role[];
}) {
  return <PendingInvitations read={await read} roles={roles} />;
}

export default function TenantMembersPage({ searchParams }: Props) {
  return (
    <div className="w-full space-y-6">
      <Suspense fallback={<MembersSkeleton />}>
        <MembersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
