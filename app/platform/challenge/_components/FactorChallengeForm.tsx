'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AuthShell } from '@/app/(auth)/_components/AuthShell';
import { beginFactor, finishFactor } from '../../login/actions';

export function FactorChallengeForm() {
  const [start, startAction, starting] = useActionState(beginFactor, { message: '' });
  const [finish, finishAction, finishing] = useActionState(finishFactor, { message: '' });
  const errorMessage = start.message || finish.message;

  return (
    <AuthShell maxWidth="md" showCatalogLink={false}>
      <section className="w-full space-y-5 rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm sm:p-8">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#eef3dd] px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#486022]">
            <ShieldCheck size={14} aria-hidden="true" />
            Verifikasi 2 Langkah
          </p>
          <h1 className="mt-4 text-2xl font-black tracking-[-0.03em] text-[#17231f]">
            Faktor kedua platform
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[#52615b]">
            Gunakan kode dari aplikasi autentikator Anda. Pendaftaran faktor baru memerlukan otorisasi operator terlebih dahulu.
          </p>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-4 text-sm font-medium text-[#7a1b14]"
          >
            {errorMessage}
          </p>
        )}

        {!start.ready ? (
          <div className="grid gap-3">
            <form action={startAction}>
              <input type="hidden" name="purpose" value="verify" />
              <button
                type="submit"
                disabled={starting}
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
              >
                {starting ? 'Memulai...' : 'Verifikasi faktor yang ada'}
              </button>
            </form>
            <form action={startAction}>
              <input type="hidden" name="purpose" value="enroll" />
              <button
                type="submit"
                disabled={starting}
                className="flex min-h-11 w-full items-center justify-center rounded-full border border-[#c8d0c5] bg-white px-5 py-2.5 text-sm font-bold text-[#17231f] transition-colors hover:bg-[#eef3dd]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
              >
                Daftar faktor baru (dengan otorisasi)
              </button>
            </form>
          </div>
        ) : (
          <form action={finishAction} className="space-y-4">
            {start.secret && (
              <p className="rounded-2xl border border-[#dfe3d7] bg-[#f8f7f3] p-4 text-sm text-[#17231f]">
                Masukkan kunci pengaturan ini ke aplikasi autentikator Anda:{' '}
                <code className="break-all font-mono font-semibold">{start.secret}</code>. Jangan bagikan ke siapa pun.
              </p>
            )}
            <div>
              <label htmlFor="factor-code" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                Kode 6 digit
              </label>
              <input
                id="factor-code"
                name="code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
                placeholder="123456"
                className="min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3.5 py-2.5 font-mono text-sm tracking-[0.2em] text-[#17231f] placeholder:tracking-normal placeholder:text-[#65726c] focus:border-[#486022] focus:outline-none focus:ring-2 focus:ring-[#486022]/25"
              />
            </div>
            <button
              type="submit"
              disabled={finishing}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
            >
              {finishing ? 'Memverifikasi...' : 'Verifikasi'}
            </button>
          </form>
        )}

        {start.ready && (
          <form action={startAction} className="text-center">
            <input type="hidden" name="purpose" value={start.purpose} />
            <button
              type="submit"
              disabled={starting}
              className="text-sm font-semibold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] disabled:opacity-60"
            >
              Mulai tantangan baru
            </button>
          </form>
        )}

        <div className="border-t border-[#eef0e9] pt-4 text-center">
          <Link
            href="/platform/login"
            className="inline-flex min-h-11 items-center text-sm font-bold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
          >
            Masuk ulang
          </Link>
        </div>
      </section>
    </AuthShell>
  );
}
