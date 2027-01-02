import Link from 'next/link';
import { cookies } from 'next/headers';
import { CircleAlert, RotateCcw } from 'lucide-react';
import { PublicHeader } from '../_components/PublicHeader';
import { CatalogCard } from './_components/CatalogCard';
import { getCatalog } from '@/lib/catalog';
import { getSessionIdentityFromToken } from '@/lib/auth-session';
import { catalogListMetadata } from '@/lib/site-metadata';

export const metadata = catalogListMetadata();

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams;
  const result = await getCatalog(params, { pageSize: 12, revalidateSeconds: 60, forwardClientIp: false });
  // The catalog is public, but it is also where a parent lands after signing in, so
  // a signed-in user needs clear dashboard links and a way out of the session.
  const token = (await cookies()).get(process.env.AUTH_COOKIE_NAME || 'auth_token')?.value;
  const session = getSessionIdentityFromToken(token);
  const page = typeof params.page === 'string' && /^\d+$/.test(params.page) ? Number(params.page) : 1;
  const query = new URLSearchParams(Object.entries(params).flatMap(([key, value]) => typeof value === 'string' && key !== 'page' ? [[key, value]] : []));
  const pageLink = (next: number) => { const value = new URLSearchParams(query); value.set('page', String(next)); return `/kelas?${value}`; };
  const tenantId = typeof params.tenant_id === 'string' ? params.tenant_id.trim() : '';
  const tenantName = tenantId
    ? result.data?.items.find(item => item.tenant_id === tenantId)?.tenant_name
    : undefined;
  const allClassesQuery = new URLSearchParams(query);
  allClassesQuery.delete('tenant_id');
  allClassesQuery.delete('page');
  const allClassesHref = allClassesQuery.size ? `/kelas?${allClassesQuery}` : '/kelas';
  const tenantFilterLabel = tenantName ? `Kelas dari ${tenantName}` : 'Filter tenant diterapkan';
  const currentQuery = new URLSearchParams(Object.entries(params).flatMap(([key, value]) => typeof value === 'string' ? [[key, value]] : []));
  const currentHref = currentQuery.size ? `/kelas?${currentQuery}` : '/kelas';
  const resetFiltersHref = tenantId ? `/kelas?${new URLSearchParams({ tenant_id: tenantId })}` : '/kelas';
  const hasActiveFilter = Boolean(
    (typeof params.search === 'string' && params.search.trim()) ||
    (typeof params.type === 'string' && params.type.trim()) ||
    (typeof params.min_price === 'string' && params.min_price.trim()) ||
    (typeof params.max_price === 'string' && params.max_price.trim()) ||
    (typeof params.sort === 'string' && params.sort.trim() && params.sort !== 'newest')
  );
  const fieldClass = 'min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3 text-sm text-[#17231f] placeholder:text-[#65726c] transition-colors hover:border-[#9aa896] focus:border-[#486022] focus:outline-none focus:ring-2 focus:ring-[#486022]/25';

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#17231f] [color-scheme:light]">
      <PublicHeader session={session ? { isParent: Boolean(session.isParent) } : null} />

      <main className="mx-auto max-w-7xl px-5 pb-16 pt-4 sm:px-8 lg:px-10">
        <header className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[.16em] text-[#486022]">Katalog publik</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-.04em] sm:text-6xl">Temukan kelas yang pas.</h1>
          <p className="mt-3 text-base leading-7 text-[#52615b] sm:text-lg">
            Jelajahi kelas grup dan privat dari berbagai lembaga pendidikan yang tergabung di KelolaKelas.
          </p>
        </header>

        {tenantId && (
          <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#eef3dd] p-4" aria-label="Filter tenant">
            <p className="font-semibold text-[#17231f]">{tenantFilterLabel}</p>
            <Link className="font-bold text-[#486022] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]" href={allClassesHref}>Lihat semua kelas</Link>
          </section>
        )}

        <form
          aria-label="Filter katalog kelas"
          className="mt-8 rounded-3xl border border-[#dfe3d7] bg-white p-4 shadow-sm sm:p-5"
          action="/kelas"
        >
          {tenantId && <input type="hidden" name="tenant_id" value={tenantId} />}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)_auto] lg:items-end">
            <div className="col-span-2 lg:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold text-[#4c5b47]" htmlFor="catalog-search">Cari kelas</label>
              <input id="catalog-search" name="search" defaultValue={typeof params.search === 'string' ? params.search : ''} className={fieldClass} placeholder="Contoh: Matematika" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#4c5b47]" htmlFor="catalog-type">Tipe kelas</label>
              <select id="catalog-type" name="type" defaultValue={typeof params.type === 'string' ? params.type : ''} className={`${fieldClass} pr-8`}>
                <option value="">Semua tipe</option>
                <option value="group">Grup</option>
                <option value="private">Privat</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#4c5b47]" htmlFor="catalog-sort">Urutkan</label>
              <select id="catalog-sort" name="sort" defaultValue={typeof params.sort === 'string' ? params.sort : 'newest'} className={`${fieldClass} pr-8`}>
                <option value="newest">Terbaru</option>
                <option value="name_asc">Nama A–Z</option>
                <option value="price_asc">Harga terendah</option>
                <option value="price_desc">Harga tertinggi</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#4c5b47]" htmlFor="catalog-min-price">Harga min.</label>
              <input id="catalog-min-price" type="number" min="0" name="min_price" defaultValue={typeof params.min_price === 'string' ? params.min_price : ''} className={fieldClass} placeholder="Rp 0" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#4c5b47]" htmlFor="catalog-max-price">Harga maks.</label>
              <input id="catalog-max-price" type="number" min="0" name="max_price" defaultValue={typeof params.max_price === 'string' ? params.max_price : ''} className={fieldClass} placeholder="Rp 500.000" />
            </div>
            <button type="submit" className="col-span-2 min-h-11 whitespace-nowrap rounded-xl bg-[#17231f] px-5 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] lg:col-span-1">
              Terapkan
            </button>
          </div>
          {hasActiveFilter && (
            <div className="mt-3 flex justify-end border-t border-[#eef0e9] pt-3">
              <Link href={resetFiltersHref} className="text-xs font-semibold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]">
                Reset filter
              </Link>
            </div>
          )}
        </form>

        {result.error === 'invalid_filter' && (
          <div role="alert" className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#e6cb7a] bg-[#fff3ca] p-5 text-[#5c3e05] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
              <p className="font-medium">Filter tidak valid. Periksa nilai lalu coba lagi.</p>
            </div>
            <Link href={resetFiltersHref} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[#c8a84a] bg-white px-4 text-sm font-bold text-[#17231f] hover:bg-[#fdf8e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
              Reset filter
            </Link>
          </div>
        )}

        {result.error === 'api' && (
          <div role="alert" className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-5 text-[#7a1b14] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
              <div>
                <p className="font-bold">Katalog belum dapat dimuat.</p>
                <p className="mt-0.5 text-sm text-[#8d2c24]">Coba muat ulang beberapa saat lagi.</p>
              </div>
            </div>
            <a href={currentHref} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#17231f] px-5 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
              <RotateCcw size={16} aria-hidden="true" />
              Coba lagi
            </a>
          </div>
        )}

        {result.data && (result.data.items.length ? (
          <>
            <p className="mt-8 text-sm font-medium text-[#4c5b47]">{result.data.pagination.total_items} kelas tersedia</p>
            <section className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Daftar kelas">
              {result.data.items.map(item => <CatalogCard item={item} key={item.id} />)}
            </section>
            {result.data.pagination.total_pages > 1 && (
              <nav className="mt-10 flex justify-between" aria-label="Halaman katalog">
                {page > 1 ? <Link className="font-bold text-[#486022] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]" href={pageLink(page - 1)}>← Sebelumnya</Link> : <span />}
                {page < result.data.pagination.total_pages && <Link className="font-bold text-[#486022] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]" href={pageLink(page + 1)}>Berikutnya →</Link>}
              </nav>
            )}
          </>
        ) : (
          <section className="mt-8 rounded-3xl border border-dashed border-[#c8d0c5] bg-white p-10 text-center">
            <h2 className="text-2xl font-black">Belum ada kelas yang cocok.</h2>
            <p className="mt-2 text-[#52615b]">Coba hapus atau ubah filter pencarian Anda.</p>
            {hasActiveFilter && (
              <Link href={resetFiltersHref} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#17231f] px-5 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
                Reset filter
              </Link>
            )}
          </section>
        ))}
      </main>
    </div>
  );
}
