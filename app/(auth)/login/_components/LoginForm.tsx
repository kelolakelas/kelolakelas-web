'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { PasswordInput } from '../../_components/PasswordInput';
import { loginAction, type ActionResponse } from '../_actions/actions';

const initialState: ActionResponse = {
  success: false,
  message: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] shadow-xs transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <svg
            className="h-4 w-4 animate-spin text-[#f8f7f3]"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Sedang masuk...
        </span>
      ) : (
        'Masuk'
      )}
    </button>
  );
}

export function LoginForm({ registered = false, reset = false, redirectTo }: { registered?: boolean; reset?: boolean; redirectTo?: string }) {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <div className="w-full rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm sm:p-8">
      <div className="mb-6 text-left">
        <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f]">Selamat datang kembali</h1>
        <p className="mt-1.5 text-sm text-[#52615b]">Masuk ke akun KelolaKelas Anda</p>
      </div>

      {redirectTo && !registered && !reset && !state.message && (
        <div className="mb-6 rounded-2xl border border-[#dfe3d7] bg-[#eef3dd]/70 p-3.5 text-sm text-[#17231f]">
          <p className="font-medium">Masuk untuk melanjutkan ke halaman yang diminta.</p>
        </div>
      )}

      {registered && !state.message && (
        <div
          role="status"
          className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <p className="font-medium">Akun berhasil dibuat. Silakan masuk untuk melanjutkan.</p>
        </div>
      )}

      {reset && (
        <p role="status" className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          Password berhasil diubah. Silakan masuk kembali.
        </p>
      )}

      {state.message && !state.success && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-4 text-sm text-[#7a1b14]"
        >
          <p className="font-medium">{state.message}</p>
        </div>
      )}

      <form action={formAction} noValidate className="space-y-5">
        {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
            Alamat email
          </label>
          <input
            id="email"
            name="email"
            defaultValue={state.values?.email ?? ''}
            type="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(state.errors?.email)}
            aria-describedby={state.errors?.email ? 'email-error' : undefined}
            className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-normal text-[#17231f] placeholder:text-[#65726c] transition-colors focus:outline-none focus:ring-2 ${
              state.errors?.email
                ? 'border-red-500 focus:border-red-600 focus:ring-red-500/25'
                : 'border-[#c8d0c5] hover:border-[#9aa896] focus:border-[#486022] focus:ring-[#486022]/25'
            }`}
            placeholder="nama@contoh.id"
          />
          {state.errors?.email && (
            <p id="email-error" className="mt-1.5 text-xs font-medium text-red-700">
              {state.errors.email[0]}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="password" className="block text-sm font-semibold text-[#17231f]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
            >
              Lupa password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(state.errors?.password)}
            aria-describedby={state.errors?.password ? 'password-error' : undefined}
            className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-normal text-[#17231f] placeholder:text-[#65726c] transition-colors focus:outline-none focus:ring-2 ${
              state.errors?.password
                ? 'border-red-500 focus:border-red-600 focus:ring-red-500/25'
                : 'border-[#c8d0c5] hover:border-[#9aa896] focus:border-[#486022] focus:ring-[#486022]/25'
            }`}
            placeholder="Masukkan password Anda"
          />
          {state.errors?.password && (
            <p id="password-error" className="mt-1.5 text-xs font-medium text-red-700">
              {state.errors.password[0]}
            </p>
          )}
        </div>

        <SubmitButton />
      </form>

      <p className="mt-6 text-center text-sm text-[#52615b]">
        Belum punya akun?{' '}
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center font-bold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
        >
          Daftar
        </Link>
      </p>

      <div className="mt-4 border-t border-[#eef0e9] pt-4 text-center">
        <Link
          href="/platform/login"
          className="text-xs font-medium text-[#52615b] transition-colors hover:text-[#17231f] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
        >
          Masuk sebagai admin platform
        </Link>
      </div>
    </div>
  );
}
