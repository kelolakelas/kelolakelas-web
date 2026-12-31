import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ChevronRight, Plus, Settings, Users } from 'lucide-react';
import { OverviewMetrics } from './_components/OverviewMetrics';
import { OverviewMetricsSkeleton } from './_components/OverviewSkeleton';
import { SalesSummaryCard, SalesSummarySkeleton } from './_components/SalesSummaryCard';
import { readTenantNav } from './_queries/membership';
import { overviewAccess } from './_lib/overview';

export const metadata: Metadata = {
  title: 'Ringkasan - KelolaKelas',
  description:
    'Ringkasan portal lembaga, anggota aktif, dan pintasan pengelolaan utama.',
  alternates: {
    canonical: '/dashboard/tenant',
  },
};

/**
 * Tenant overview screen (KEL-171).
 *
 * The greeting follows the caller's own membership role instead of a static
 * "Tenant Admin" label: there is no person name in the JWT or the membership
 * response, so the role name is the only honest identity available. When the
 * membership cannot be read the greeting stays neutral rather than claiming
 * a role. No service health is shown here — real health checks are out of
 * scope — so nothing on this screen implies a status that was never measured.
 */
export default async function TenantOverviewPage() {
  const nav = await readTenantNav();
  const permissions = nav.state === 'ok' ? nav.membership.permissions : [];
  const access = overviewAccess(permissions);
  const greeting = nav.roleName ? `Selamat datang kembali, ${nav.roleName}` : 'Selamat datang kembali';

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#dfe3d7] dark:border-[#24342d]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
            {greeting}
          </h1>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Ringkasan aktivitas dan pengelolaan lembaga Anda hari ini.
          </p>
        </div>

        {access.invitations && (
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/tenant/members"
              className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#17231f] px-5 py-2.5 text-sm font-bold text-[#f8f7f3] shadow-xs transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] dark:bg-[#d9f25b] dark:text-[#17231f] dark:hover:bg-[#cde84c]"
            >
              <Plus size={18} aria-hidden="true" />
              <span>Undang Anggota</span>
            </Link>
          </div>
        )}
      </div>

      {/* Metric Cards wrapped in Suspense for PPR */}
      {access.metricCount > 0 && (
        <Suspense fallback={<OverviewMetricsSkeleton count={access.metricCount} />}>
          <OverviewMetrics permissions={permissions} />
        </Suspense>
      )}

      {/* KEL-58: own boundary, so a slow or failed billing read never holds back the metrics above */}
      <Suspense fallback={<SalesSummarySkeleton />}>
        <SalesSummaryCard />
      </Suspense>

      {/* Quick Action & System Shortcuts Section */}
      {(access.members || access.settings) && (
        <div className="grid grid-cols-1 gap-6">
          <div className="rounded-2xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-xs dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1] space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">
                Pengelolaan Lembaga
              </h2>
              <p className="mt-1 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
                Akses cepat ke alur administrasi utama untuk lembaga Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {access.members && (
                <Link
                  href="/dashboard/tenant/members"
                  className="group flex min-h-[44px] items-center justify-between rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-4 transition-colors hover:border-[#486022] hover:bg-[#eef3dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] dark:border-[#2b3d35] dark:bg-[#1c2b25] dark:hover:border-[#d9f25b]/60 dark:hover:bg-[#22352b]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3dd] text-[#486022] dark:bg-[#263a30] dark:text-[#d9f25b]">
                      <Users size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#17231f] dark:text-[#f2f5f1]">
                        Direktori Anggota
                      </div>
                      <div className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
                        {access.invitations ? 'Lihat & undang anggota tim' : 'Lihat anggota tim'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} aria-hidden="true" className="text-[#4c5b47] transition-transform group-hover:translate-x-0.5 dark:text-[#b4c4bc]" />
                </Link>
              )}

              {access.settings && (
                <Link
                  href="/dashboard/tenant/settings"
                  className="group flex min-h-[44px] items-center justify-between rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-4 transition-colors hover:border-[#486022] hover:bg-[#eef3dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] dark:border-[#2b3d35] dark:bg-[#1c2b25] dark:hover:border-[#d9f25b]/60 dark:hover:bg-[#22352b]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff3ca] text-[#76520b] dark:bg-[#3a3017] dark:text-[#f4d474]">
                      <Settings size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#17231f] dark:text-[#f2f5f1]">
                        Pengaturan Lembaga
                      </div>
                      <div className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
                        Profil & lokasi lembaga
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} aria-hidden="true" className="text-[#4c5b47] transition-transform group-hover:translate-x-0.5 dark:text-[#b4c4bc]" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
