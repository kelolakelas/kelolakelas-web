import type { Metadata } from 'next';
import Link from 'next/link';
import { VoucherForm } from './_components/VoucherForm';
import { VoucherList } from './_components/VoucherList';
import { parseVoucherPage, TENANT_VOUCHERS_PATH } from './_lib/schema';
import { getTenantVouchers } from './_queries/queries';

export const metadata: Metadata = {
  title: 'Voucher - KelolaKelas',
  description: 'Kelola kode voucher diskon lembaga untuk pendaftaran kelas grup.',
  alternates: {
    canonical: '/dashboard/tenant/vouchers',
  },
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TenantVouchersPage({ searchParams }: PageProps) {
  const page = parseVoucherPage(await searchParams);
  const result = await getTenantVouchers(page);
  return (
    <div className="w-full space-y-6">
      <header className="pb-4 border-b border-[#dfe3d7] dark:border-[#24342d]">
        <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
          Voucher
        </h1>
        <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
          Buat, ubah, dan nonaktifkan voucher lembaga. Orang tua dapat memakai voucher pada pendaftaran awal kelas grup (tidak berlaku untuk perpanjangan atau kelas privat).
        </p>
      </header>
      {result.error ? (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <p>{result.message}</p>
          {result.error !== 'forbidden' && (
            <Link href={TENANT_VOUCHERS_PATH} className="mt-2 inline-block font-bold underline">
              Coba lagi
            </Link>
          )}
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-[#dfe3d7] bg-white p-5 shadow-xs sm:p-6 dark:border-[#24342d] dark:bg-[#16221e]">
            <h2 className="mb-4 text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">Buat voucher</h2>
            <VoucherForm />
          </section>
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">
              Daftar voucher ({result.data.pagination.total_items})
            </h2>
            <VoucherList vouchers={result.data.vouchers} />
            <nav aria-label="Halaman voucher" className="flex items-center gap-4 text-sm">
              {page > 1 && (
                <Link className="font-bold text-[#486022] hover:underline dark:text-[#cbe65a]" href={`${TENANT_VOUCHERS_PATH}?page=${page - 1}`}>
                  ← Sebelumnya
                </Link>
              )}
              <span className="text-[#4c5b47] dark:text-[#b4c4bc]">
                Halaman {page} dari {Math.max(1, result.data.pagination.total_pages)}
              </span>
              {page < result.data.pagination.total_pages && (
                <Link className="font-bold text-[#486022] hover:underline dark:text-[#cbe65a]" href={`${TENANT_VOUCHERS_PATH}?page=${page + 1}`}>
                  Berikutnya →
                </Link>
              )}
            </nav>
          </section>
        </>
      )}
    </div>
  );
}
