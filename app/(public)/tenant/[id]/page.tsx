import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { CircleAlert, MapPin, RotateCcw } from 'lucide-react';
import { getSessionIdentityFromToken } from '@/lib/auth-session';
import { getPublicTenant } from '@/lib/public-tenant';
import { getCatalog } from '@/lib/catalog';
import { PublicHeader } from '../../_components/PublicHeader';
import { CatalogCard } from '../../kelas/_components/CatalogCard';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { id } = await params;
  const result = await getPublicTenant(id);
  return result.data
    ? { title: `${result.data.name} | KelolaKelas`, description: `Lihat kelas yang dipublikasikan oleh ${result.data.name}.` }
    : { title: 'Profil tenant | KelolaKelas', robots: { index: false, follow: false } };
}

export default async function TenantProfile({ params, searchParams }: Props) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get(process.env.AUTH_COOKIE_NAME || 'auth_token')?.value;
  const session = getSessionIdentityFromToken(token);
  const headerSession = session ? { isParent: Boolean(session.isParent) } : null;
  const { page } = await searchParams;

  const [profile, classes] = await Promise.all([
    getPublicTenant(id),
    getCatalog({ tenant_id: id, page }, { revalidateSeconds: 60, forwardClientIp: false }),
  ]);
  if (profile.error === 'not_found') notFound();
  if (!profile.data) {
    return (
      <div className="min-h-screen bg-[#f8f7f3] text-[#17231f] [color-scheme:light]">
        <PublicHeader session={headerSession} />
        <main className="mx-auto max-w-3xl px-5 py-14">
          <section role="alert" className="rounded-[2rem] border border-[#f2c6c3] bg-white p-8 text-center shadow-sm sm:p-12">
            <CircleAlert className="mx-auto text-[#b42318]" size={32} aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-black tracking-[-0.03em]">Profil belum dapat dimuat</h1>
            <p className="mt-3 text-[#52615b]">Silakan coba lagi beberapa saat nanti.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={`/tenant/${encodeURIComponent(id)}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#17231f] px-6 font-bold text-[#f8f7f3] hover:bg-[#24352f]"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Coba lagi
              </a>
              <Link href="/kelas" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#c8d0c5] px-6 font-bold text-[#17231f] hover:bg-[#eef3dd]/60">
                Kembali ke katalog
              </Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const tenant = profile.data;
  const pagination = classes.data?.pagination;
  const retryHref = `/tenant/${encodeURIComponent(id)}${typeof page === 'string' ? `?page=${encodeURIComponent(page)}` : ''}`;

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#17231f]">
      <PublicHeader session={headerSession} />
      <main className="px-5 pb-16 pt-4 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/kelas"
            className="inline-flex min-h-10 items-center font-bold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
          >
            ← Semua kelas
          </Link>
          <section className="mt-5 rounded-3xl border border-[#dfe3d7] bg-white p-7 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#486022]">Profil Lembaga</p>
            <h1 className="mt-2 text-4xl font-black tracking-[-0.03em]">{tenant.name}</h1>
            <p className="mt-3 flex gap-2 text-[#4c5b47]">
              <MapPin className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
              <span>{tenant.address || 'Lokasi belum tersedia.'}</span>
            </p>
          </section>
          <section className="mt-10" aria-labelledby="published-classes">
            <h2 id="published-classes" className="text-2xl font-black tracking-[-0.03em]">
              Kelas yang dipublikasikan
            </h2>
            {classes.error ? (
              <div role="alert" className="mt-4 flex flex-col gap-4 rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-5 text-[#7a1b14] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
                  <p className="font-medium">
                    {classes.error === 'invalid_filter'
                      ? 'Nomor halaman tidak valid.'
                      : 'Kelas belum dapat dimuat. Silakan coba lagi.'}
                  </p>
                </div>
                <a
                  href={classes.error === 'invalid_filter' ? `/tenant/${encodeURIComponent(id)}` : retryHref}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#17231f] px-5 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f]"
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  Coba lagi
                </a>
              </div>
            ) : classes.data.items.length ? (
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {classes.data.items.map(item => <CatalogCard key={item.id} item={item} />)}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-[#c8d0c5] bg-white p-8 text-center text-[#52615b]">
                Belum ada kelas yang dipublikasikan pada halaman ini.
              </p>
            )}
            {pagination && pagination.total_pages > 1 && (
              <nav aria-label="Halaman kelas" className="mt-8 flex items-center gap-5 text-sm">
                {pagination.page > 1 && (
                  <Link className="font-bold text-[#486022] underline" href={`/tenant/${encodeURIComponent(id)}?page=${pagination.page - 1}`}>
                    ← Sebelumnya
                  </Link>
                )}
                <span className="text-[#4c5b47]">
                  Halaman {pagination.page} dari {pagination.total_pages}
                </span>
                {pagination.page < pagination.total_pages && (
                  <Link className="font-bold text-[#486022] underline" href={`/tenant/${encodeURIComponent(id)}?page=${pagination.page + 1}`}>
                    Berikutnya →
                  </Link>
                )}
              </nav>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
