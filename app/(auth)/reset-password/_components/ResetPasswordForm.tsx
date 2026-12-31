'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { PasswordInput } from '../../_components/PasswordInput';
import { confirmPasswordReset, type ResetActionState } from '../_actions/actions';

const initialState: ResetActionState = { message: '' };

const baseInputClass =
  'min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#17231f] placeholder:text-[#65726c] transition-colors focus:outline-none focus:ring-2';
const validInputClass =
  'border-[#c8d0c5] hover:border-[#9aa896] focus:border-[#486022] focus:ring-[#486022]/25';
const errorInputClass =
  'border-red-500 focus:border-red-600 focus:ring-red-500/25';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] shadow-xs transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
    >
      {pending ? 'Menyimpan...' : 'Simpan password baru'}
    </button>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(confirmPasswordReset, initialState);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.message) feedbackRef.current?.focus(); }, [state]);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.message && (
        <p
          ref={feedbackRef}
          role="alert"
          tabIndex={-1}
          className="rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-4 text-sm font-medium text-[#7a1b14]"
        >
          {state.message}
        </p>
      )}
      {state.invalidToken ? (
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
        >
          Minta tautan baru
        </Link>
      ) : (
        <>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
              Password baru
            </label>
            <PasswordInput
              id="new-password"
              name="password"
              autoComplete="new-password"
              minLength={6}
              required
              aria-invalid={Boolean(state.errors?.password)}
              aria-describedby={state.errors?.password ? 'password-error' : 'new-password-hint'}
              placeholder="Masukkan password baru"
              className={`${baseInputClass} ${state.errors?.password ? errorInputClass : validInputClass}`}
            />
            <p id="new-password-hint" className="mt-1.5 text-xs text-[#4c5b47]">
              Minimal 6 karakter.
            </p>
            {state.errors?.password && (
              <p id="password-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
                {state.errors.password[0]}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
              Konfirmasi password baru
            </label>
            <PasswordInput
              id="confirm-password"
              name="confirmPassword"
              autoComplete="new-password"
              required
              aria-invalid={Boolean(state.errors?.confirmPassword)}
              aria-describedby={state.errors?.confirmPassword ? 'confirm-error' : undefined}
              placeholder="Ulangi password baru"
              className={`${baseInputClass} ${state.errors?.confirmPassword ? errorInputClass : validInputClass}`}
            />
            {state.errors?.confirmPassword && (
              <p id="confirm-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {state.errors.confirmPassword[0]}
              </p>
            )}
          </div>
          <SubmitButton />
        </>
      )}
    </form>
  );
}
