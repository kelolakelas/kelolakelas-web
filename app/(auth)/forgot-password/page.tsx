import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '../_components/AuthShell';
import { RequestResetForm } from './_components/RequestResetForm';

export const metadata: Metadata = { title: 'Lupa password - KelolaKelas', robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  return (
    <AuthShell maxWidth="md">
      <section className="w-full space-y-5 rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm sm:p-8">
        <div>
          <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f]" tabIndex={-1}>
            Lupa password?
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[#52615b]">
            Masukkan alamat email terdaftar untuk menerima tautan pengaturan ulang password.
          </p>
        </div>
        {sent === '1' ? (
          <p
            role="status"
            tabIndex={-1}
            className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
          >
            Jika alamat email terdaftar, kami akan mengirim tautan untuk mengatur ulang password.
          </p>
        ) : (
          <RequestResetForm />
        )}
        <div className="border-t border-[#eef0e9] pt-4 text-center">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center text-sm font-bold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
          >
            ← Kembali ke halaman masuk
          </Link>
        </div>
      </section>
    </AuthShell>
  );
}
