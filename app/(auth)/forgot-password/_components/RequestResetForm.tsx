'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { requestPasswordReset, type ResetActionState } from '../../reset-password/_actions/actions';

const initialState: ResetActionState = { message: '' };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-[#f8f7f3] shadow-xs transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] disabled:opacity-60"
    >
      {pending ? 'Mengirim...' : 'Kirim tautan reset'}
    </button>
  );
}

export function RequestResetForm() {
  const [state, action] = useActionState(requestPasswordReset, initialState);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.message) feedbackRef.current?.focus(); }, [state]);
  return (
    <form action={action} noValidate className="space-y-4">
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
      <div>
        <label htmlFor="reset-email" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
          Alamat email
        </label>
        <input
          id="reset-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.errors?.email)}
          aria-describedby={state.errors?.email ? 'reset-email-error' : undefined}
          placeholder="nama@contoh.id"
          className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#17231f] placeholder:text-[#65726c] transition-colors focus:outline-none focus:ring-2 ${
            state.errors?.email
              ? 'border-red-500 focus:border-red-600 focus:ring-red-500/25'
              : 'border-[#c8d0c5] hover:border-[#9aa896] focus:border-[#486022] focus:ring-[#486022]/25'
          }`}
        />
        {state.errors?.email && (
          <p id="reset-email-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
            {state.errors.email[0]}
          </p>
        )}
      </div>
      <SubmitButton />
    </form>
  );
}
