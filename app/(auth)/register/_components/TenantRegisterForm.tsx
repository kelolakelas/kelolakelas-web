'use client';

import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { PasswordInput } from '../../_components/PasswordInput';
import { registerTenant, type ActionResponse } from '../_actions/actions';

const initialState: ActionResponse = {
  success: false,
  message: '',
};

const baseInputClass =
  'min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-normal text-[#17231f] placeholder:text-[#65726c] transition-colors focus:outline-none focus:ring-2';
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
          Mendaftarkan lembaga...
        </span>
      ) : (
        'Daftarkan Lembaga'
      )}
    </button>
  );
}

export function TenantRegisterForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(registerTenant, initialState);

  useEffect(() => {
    if (state.success && state.redirectTo) {
      router.push(state.redirectTo);
    }
  }, [state.success, state.redirectTo, router]);

  return (
    <div className="w-full rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm sm:p-8">
      <div className="mb-6 text-left">
        <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f]">
          Daftar Lembaga
        </h1>
        <p className="mt-1.5 text-sm text-[#52615b]">
          Buat ruang kerja lembaga baru beserta akun pemiliknya.
        </p>
      </div>

      {state.message && !state.success && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#f2c6c3] bg-[#fde8e7] p-4 text-sm text-[#7a1b14]"
        >
          <p className="font-medium">{state.message}</p>
        </div>
      )}

      <form action={formAction} noValidate className="space-y-6">
        <section className="border-b border-[#eef0e9] pb-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-[#486022]">
            Detail Lembaga
          </h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="tenant_name" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                Nama lembaga <span className="text-red-600">*</span>
              </label>
              <input
                id="tenant_name"
                name="tenant_name"
                defaultValue={state.values?.tenant_name ?? ''}
                type="text"
                required
                aria-invalid={Boolean(state.errors?.tenant_name)}
                aria-describedby={state.errors?.tenant_name ? 'tenant_name-error' : undefined}
                className={`${baseInputClass} ${state.errors?.tenant_name ? errorInputClass : validInputClass}`}
                placeholder="Bimbel Cerdas"
              />
              {state.errors?.tenant_name && (
                <p id="tenant_name-error" className="mt-1.5 text-xs font-medium text-red-700">
                  {state.errors.tenant_name[0]}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tenant_phone" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                  Telepon lembaga <span className="font-normal text-[#4c5b47]">(Opsional)</span>
                </label>
                <input
                  id="tenant_phone"
                  name="tenant_phone"
                  defaultValue={state.values?.tenant_phone ?? ''}
                  type="tel"
                  className={`${baseInputClass} ${validInputClass}`}
                  placeholder="021-555-1234"
                />
              </div>

              <div>
                <label htmlFor="tenant_address" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                  Alamat lembaga <span className="font-normal text-[#4c5b47]">(Opsional)</span>
                </label>
                <input
                  id="tenant_address"
                  name="tenant_address"
                  defaultValue={state.values?.tenant_address ?? ''}
                  type="text"
                  className={`${baseInputClass} ${validInputClass}`}
                  placeholder="Jl. Pendidikan No. 12, Jakarta"
                />
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-[#486022]">
            Detail Akun Pemilik
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="first_name" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                  Nama depan <span className="text-red-600">*</span>
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  defaultValue={state.values?.first_name ?? ''}
                  type="text"
                  autoComplete="given-name"
                  required
                  aria-invalid={Boolean(state.errors?.first_name)}
                  aria-describedby={state.errors?.first_name ? 'first_name-error' : undefined}
                  className={`${baseInputClass} ${state.errors?.first_name ? errorInputClass : validInputClass}`}
                  placeholder="Siti"
                />
                {state.errors?.first_name && (
                  <p id="first_name-error" className="mt-1.5 text-xs font-medium text-red-700">
                    {state.errors.first_name[0]}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="last_name" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                  Nama belakang <span className="text-red-600">*</span>
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  defaultValue={state.values?.last_name ?? ''}
                  type="text"
                  autoComplete="family-name"
                  required
                  aria-invalid={Boolean(state.errors?.last_name)}
                  aria-describedby={state.errors?.last_name ? 'last_name-error' : undefined}
                  className={`${baseInputClass} ${state.errors?.last_name ? errorInputClass : validInputClass}`}
                  placeholder="Rahmawati"
                />
                {state.errors?.last_name && (
                  <p id="last_name-error" className="mt-1.5 text-xs font-medium text-red-700">
                    {state.errors.last_name[0]}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                Alamat email pemilik <span className="text-red-600">*</span>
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
                className={`${baseInputClass} ${state.errors?.email ? errorInputClass : validInputClass}`}
                placeholder="pemilik@lembaga.id"
              />
              {state.errors?.email && (
                <p id="email-error" className="mt-1.5 text-xs font-medium text-red-700">
                  {state.errors.email[0]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                Password <span className="text-red-600">*</span>
              </label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                required
                aria-invalid={Boolean(state.errors?.password)}
                aria-describedby={state.errors?.password ? 'password-error' : 'password-hint'}
                className={`${baseInputClass} ${state.errors?.password ? errorInputClass : validInputClass}`}
                placeholder="Buat password akun"
              />
              <p id="password-hint" className="mt-1.5 text-xs text-[#4c5b47]">
                Minimal 6 karakter.
              </p>
              {state.errors?.password && (
                <p id="password-error" className="mt-1 text-xs font-medium text-red-700">
                  {state.errors.password[0]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-[#17231f]">
                Telepon pemilik <span className="font-normal text-[#4c5b47]">(Opsional)</span>
              </label>
              <input
                id="phone"
                name="phone"
                defaultValue={state.values?.phone ?? ''}
                type="tel"
                autoComplete="tel"
                className={`${baseInputClass} ${validInputClass}`}
                placeholder="0812-9876-5432"
              />
            </div>
          </div>
        </section>

        <SubmitButton />
      </form>
    </div>
  );
}
