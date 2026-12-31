import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '../_components/AuthShell';
import { ResetPasswordForm } from './_components/ResetPasswordForm';

export const metadata: Metadata = { title: 'Atur ulang password - KelolaKelas', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell maxWidth="md">
      <section className="w-full space-y-5 rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm sm:p-8">
        <div>
          <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f]" tabIndex={-1}>
            Atur ulang password
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[#52615b]">
            Buat password baru untuk akun KelolaKelas Anda.
          </p>
        </div>
        {typeof token === 'string' && token.trim() ? (
          <ResetPasswordForm token={token} />
        ) : (
          <div className="space-y-4">
            <p
              role="alert"
              className="rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-4 text-sm font-medium text-[#7a1b14]"
            >
              Tautan reset tidak valid atau sudah kedaluwarsa.
            </p>
            <Link
              href="/forgot-password"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
            >
              Minta tautan baru
            </Link>
          </div>
        )}
      </section>
    </AuthShell>
  );
}
