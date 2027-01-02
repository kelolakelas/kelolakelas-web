import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

export const metadata: Metadata = {
  title: 'Halaman Tidak Ditemukan - KelolaKelas',
  robots: { index: false },
};

/**
 * Branded 404 for unmatched URLs and for every `notFound()` call that has no closer
 * `not-found.tsx` (KEL-48). Next.js renders it inside the root layout and adds
 * `<meta name="robots" content="noindex">` itself.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f7f3] px-5 py-16 text-[#17231f] [color-scheme:light] sm:px-8">
      <section className="w-full max-w-2xl rounded-[2rem] border border-[#dfe3d7] bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mb-4 flex justify-center">
          <BrandLogo size={56} className="size-14" />
        </div>
        <p className="text-sm font-bold uppercase tracking-[.16em] text-[#486022]">404 · KelolaKelas</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-.04em] sm:text-5xl">Halaman tidak ditemukan.</h1>
        <p className="mx-auto mt-4 max-w-md text-[#52615b]">Alamat yang Anda buka tidak tersedia atau sudah dipindahkan. Periksa kembali tautannya, atau lanjutkan dari katalog kelas.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/kelas" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-6 py-3 font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:w-auto">Lihat katalog</Link>
          <Link href="/" className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[#c8d0c5] px-6 py-3 font-bold text-[#17231f] transition-colors hover:bg-[#eef3dd]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:w-auto">Kembali ke beranda</Link>
        </div>
      </section>
    </main>
  );
}
