import type { Metadata } from 'next';
import { TenantLocationForm } from './_components/TenantLocationForm';
import { TenantProfileForm } from './_components/TenantProfileForm';
import { getTenantSettings } from './_queries/queries';

export const metadata: Metadata = {
  title: 'Pengaturan - KelolaKelas',
  description:
    'Perbarui profil dan lokasi lembaga agar kelas tampil pada katalog publik dengan alamat yang benar.',
  alternates: {
    canonical: '/dashboard/tenant/settings',
  },
};

/**
 * Error panel for the states that stop the forms from rendering at all.
 *
 * `forbidden` is presented as a permission state rather than as a failure: the
 * identity service guards both settings update routes with `tenant:update`, so
 * a member without it is expected here and must be told what to ask for instead
 * of being shown a technical error.
 */
function SettingsErrorPanel({
  error,
  message,
}: {
  error: 'forbidden' | 'api' | 'configuration';
  message: string;
}) {
  const isForbidden = error === 'forbidden';

  return (
    <section
      role="alert"
      className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-6 sm:p-8"
    >
      <p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700 dark:text-amber-400">
        {isForbidden ? 'Akses ditolak' : 'Pengaturan tidak tersedia'}
      </p>
      <h2 className="mt-2 text-xl font-bold text-gray-900 dark:text-gray-100">
        {isForbidden
          ? 'Anda tidak memiliki akses ke pengaturan tenant.'
          : 'Pengaturan tenant belum dapat dimuat.'}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-300">{message}</p>
    </section>
  );
}

/**
 * Tenant settings screen.
 *
 * Two independent forms over two identity endpoints: the profile
 * (`GET`/`PATCH /api/v1/tenant/settings`) and the location
 * (`GET`/`PUT /api/v1/tenant/settings/location`). Both updates require the
 * `tenant:update` permission, which the backend enforces per request; the
 * read refused case is rendered as a permission panel because a tenant whose
 * settings cannot be read cannot be given a meaningful editable form either.
 *
 * The profile form is keyed on the tenant id. The location form is keyed the
 * same way on purpose: keying it on `location_updated_at` re-mounted it after
 * every successful save (the update action revalidates this screen, which
 * changes the timestamp), and the re-mount discarded the `useActionState`
 * success message before the tenant could read it. The stored summary above
 * the inputs still reflects the latest server values through props, so the
 * backend's geocoded address appears without a re-mount.
 */
export default async function TenantSettingsPage() {
  const result = await getTenantSettings();

  if (result.error) {
    return (
      <div className="space-y-6">
        <header className="pb-4 border-b border-[#dfe3d7] dark:border-[#24342d]">
          <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
            Pengaturan Lembaga
          </h1>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Kelola profil dan lokasi lembaga yang tampil pada katalog publik.
          </p>
        </header>

        <SettingsErrorPanel error={result.error} message={result.message} />
      </div>
    );
  }

  const { profile, location } = result;

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[#dfe3d7] dark:border-[#24342d]">
        <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
          Pengaturan Lembaga
        </h1>
        <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
          Kelola profil dan lokasi lembaga yang tampil pada katalog publik.
        </p>
      </header>

      <section className="rounded-2xl border border-[#dfe3d7] bg-white p-6 shadow-xs space-y-4 dark:border-[#24342d] dark:bg-[#16221e]">
        <div>
          <h2 className="text-base font-bold text-[#17231f] dark:text-[#f2f5f1]">
            Profil lembaga
          </h2>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Nama, telepon, alamat profil, dan deskripsi yang dilihat calon pendaftar.
          </p>
        </div>
        <TenantProfileForm key={profile.id} profile={profile} readOnly={false} />
      </section>

      <section className="rounded-2xl border border-[#dfe3d7] bg-white p-6 shadow-xs space-y-4 dark:border-[#24342d] dark:bg-[#16221e]">
        <div>
          <h2 className="text-base font-bold text-[#17231f] dark:text-[#f2f5f1]">
            Lokasi lembaga
          </h2>
          <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Lokasi menentukan apakah kelas lembaga muncul pada pencarian katalog berbasis
            radius.
          </p>
        </div>
        <TenantLocationForm key={profile.id} location={location} readOnly={false} />
      </section>
    </div>
  );
}

