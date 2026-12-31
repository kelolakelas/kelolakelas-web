'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AuthShell } from '@/app/(auth)/_components/AuthShell';
import { PasswordInput } from '@/app/(auth)/_components/PasswordInput';
import { platformLogin } from '../actions';

export function PlatformLoginForm() {
  const [state, action, pending] = useActionState(platformLogin, { message: '' });
  return (
    <AuthShell maxWidth="md" showCatalogLink={false}>
      <section className="w-full rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#eef3dd] px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#486022]">
            <ShieldCheck size={14} aria-hidden="true" />
            Akses Internal Platform
          </p>
          <h1 className="mt-4 text-2xl font-black tracking-[-0.03em] text-[#17231f]">
            Masuk Admin Platform
          </h1>
          <p className="mt-1.5 text-sm text-[#52615b]">
            Khusus administrator platform KelolaKelas.
          </p>
        </div>

        {state.message && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-4 text-sm font-medium text-[#7a1b14]"
          >
            {state.message}
          </div>
        )}

        <form action={action} className="space-y-4">
          <div>
            <label htmlFor="platform-email" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
              Alamat email
            </label>
            <input
              id="platform-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              placeholder="admin@kelolakelas.id"
              className="min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3.5 py-2.5 text-sm text-[#17231f] placeholder:text-[#65726c] transition-colors hover:border-[#9aa896] focus:border-[#486022] focus:outline-none focus:ring-2 focus:ring-[#486022]/25"
            />
          </div>
          <div>
            <label htmlFor="platform-password" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
              Password
            </label>
            <PasswordInput
              id="platform-password"
              name="password"
              autoComplete="current-password"
              required
              placeholder="Masukkan password admin"
              className="min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3.5 py-2.5 text-sm text-[#17231f] placeholder:text-[#65726c] transition-colors hover:border-[#9aa896] focus:border-[#486022] focus:outline-none focus:ring-2 focus:ring-[#486022]/25"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] shadow-xs transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
          >
            {pending ? 'Memverifikasi...' : 'Lanjutkan'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#eef0e9] pt-4 text-center">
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
