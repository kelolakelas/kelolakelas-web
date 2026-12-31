import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RoleCreationForm } from './_components/RoleCreationForm';
import { RoleListTable } from './_components/RoleListTable';
import { RolesSkeleton } from './_components/RolesSkeleton';
import { getAvailablePermissions, getTenantRoles } from './_queries/queries';

export const metadata: Metadata = {
  title: 'Peran & Izin - KelolaKelas',
  description: 'Atur peran kustom dan kebijakan izin akses untuk anggota tim lembaga.',
  alternates: {
    canonical: '/dashboard/tenant/roles',
  },
};

async function RolesContent() {
  const [availablePermissions, roles] = await Promise.all([
    getAvailablePermissions(),
    getTenantRoles(),
  ]);

  return (
    <div className="space-y-6">
      {/* Existing Roles List shown first above the fold */}
      <section className="space-y-3">
        <RoleListTable roles={roles} availablePermissions={availablePermissions} />
      </section>

      {/* Collapsible Custom Role Creation Form */}
      <details className="rounded-2xl border border-[#dfe3d7] bg-white p-5 shadow-xs dark:border-[#24342d] dark:bg-[#16221e]">
        <summary className="text-base font-bold text-[#17231f] dark:text-[#f2f5f1]">
          Buat Peran Kustom Baru
        </summary>
        <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
          Pilih izin akses yang diperlukan untuk peran baru lembaga Anda.
        </p>
        <div className="mt-5">
          <RoleCreationForm availablePermissions={availablePermissions} />
        </div>
      </details>
    </div>
  );
}

export default function TenantRolesPage() {
  return (
    <div className="w-full space-y-6">
      <div className="pb-4 border-b border-[#dfe3d7] dark:border-[#24342d] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
            Manajemen Peran &amp; Izin
          </h1>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Tentukan peran kustom dan kebijakan akses yang terukur untuk tim lembaga Anda.
          </p>
        </div>
      </div>

      <Suspense fallback={<RolesSkeleton />}>
        <RolesContent />
      </Suspense>
    </div>
  );
}
