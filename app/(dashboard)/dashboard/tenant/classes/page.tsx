import type { Metadata } from 'next';
import { Suspense } from 'react';
import { readTenantNav } from '../_queries/membership';
import { categoryWritePermissions } from './_lib/schema';
import { ClassCreationWizard } from './_components/ClassCreationWizard';
import { ClassListTable } from './_components/ClassListTable';
import { ClassSkeleton } from './_components/ClassSkeleton';
import { getCategories, getClasses, getSchedules } from './_queries/queries';

export const metadata: Metadata = {
  title: 'Kelas - KelolaKelas',
  description:
    'Kelola kategori mata pelajaran, kelas, harga, dan jadwal mingguan lembaga Anda.',
  alternates: {
    canonical: '/dashboard/tenant/classes',
  },
};

/**
 * Async content component wrapped in Suspense boundary for Partial Prerendering (PPR).
 */
async function ClassesContent() {
  const nav = await readTenantNav();
  const { canUpdate, canDelete } = categoryWritePermissions(nav);
  const permissions = nav.state === 'ok' ? nav.membership?.permissions ?? [] : [];
  const canCreateClass = nav.state === 'ok' && permissions.includes('class:create');
  const [categories, classes, schedules] = await Promise.all([
    getCategories(),
    getClasses(),
    getSchedules(),
  ]);

  return (
    <div className="space-y-6">
      {/* Page Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#dfe3d7] dark:border-[#24342d]">
        <div>
          <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
            Manajemen Kelas &amp; Akademik
          </h1>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Atur kategori mata pelajaran, harga kelas, kapasitas siswa, dan jadwal mingguan.
          </p>
        </div>

        {/* Wizard Trigger Button */}
        {canCreateClass && <ClassCreationWizard existingCategories={categories} />}
      </div>

      {/* Main Responsive Data Display */}
      <ClassListTable
        categories={categories}
        classes={classes}
        schedules={schedules}
        classPermissions={permissions}
        canUpdateCategory={canUpdate}
        canDeleteCategory={canDelete}
      />
    </div>
  );
}

export default function TenantClassesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Suspense fallback={<ClassSkeleton />}>
        <ClassesContent />
      </Suspense>
    </div>
  );
}
