'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { addAccount, cancelWithdrawal, requestWithdrawal } from '../_actions/actions';
import { initialActionState, type Withdrawal } from '../_lib/finance';
import { formatCurrency } from '@/lib/payment-status';

const INPUT_CLASS =
  'mt-1.5 block min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3.5 py-2.5 text-sm text-[#17231f] placeholder:text-[#65726c] transition-colors hover:border-[#9aa896] focus:border-[#486022] focus:outline-none focus:ring-2 focus:ring-[#486022]/25 dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1] dark:placeholder:text-[#8ea097] dark:focus:border-[#d9f25b] dark:focus:ring-[#d9f25b]/25';

function Submit({ children, variant = 'primary' }: { children: React.ReactNode; variant?: 'primary' | 'danger' }) {
  const { pending } = useFormStatus();
  const styles =
    variant === 'danger'
      ? 'inline-flex min-h-10 items-center justify-center rounded-full border border-red-300 bg-white px-4 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-950/40'
      : 'inline-flex min-h-11 items-center justify-center rounded-full bg-[#17231f] px-5 py-2.5 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] disabled:opacity-50 dark:bg-[#d9f25b] dark:text-[#17231f] dark:hover:bg-[#cde84c]';
  return <button type="submit" disabled={pending} className={styles}>{pending ? 'Memproses…' : children}</button>;
}

export function AccountForm() {
  const [state, action] = useActionState(addAccount, initialActionState);
  return (
    <form action={action} className="space-y-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[#486022] dark:text-[#cbe65a]">
        Tambah rekening
      </h3>
      <div>
        <label htmlFor="finance-bank-code" className="block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]">
          Kode bank
        </label>
        <input
          id="finance-bank-code"
          className={INPUT_CLASS}
          name="bank_code"
          maxLength={255}
          placeholder="Contoh: BCA, Mandiri, BNI"
          required
        />
      </div>
      <div>
        <label htmlFor="finance-account-number" className="block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]">
          Nomor rekening
        </label>
        <input
          id="finance-account-number"
          className={INPUT_CLASS}
          name="account_number"
          maxLength={255}
          placeholder="Contoh: 1234567890"
          required
          autoComplete="off"
        />
      </div>
      <div>
        <label htmlFor="finance-account-name" className="block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]">
          Nama pemilik
        </label>
        <input
          id="finance-account-name"
          className={INPUT_CLASS}
          name="account_name"
          maxLength={255}
          placeholder="Contoh: Budi Santoso"
          required
        />
      </div>
      {state.message && (
        <p
          role="status"
          className={`rounded-xl border p-3 text-sm font-medium ${
            state.success
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100'
          }`}
        >
          {state.message}
        </p>
      )}
      <Submit>Simpan rekening</Submit>
    </form>
  );
}

export function WithdrawalForm({ available }: { available: number }) {
  const [state, action] = useActionState(requestWithdrawal, initialActionState);
  // Stable for retries and duplicate submits of this intent. A successful
  // request locks the form until a fresh page load creates a new intent/key.
  const [key] = useState(() => crypto.randomUUID());
  return (
    <form action={action} className="space-y-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[#486022] dark:text-[#cbe65a]">
        Ajukan penarikan
      </h3>
      <p className="text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
        Saldo tersedia: <strong className="font-bold tabular-nums text-[#17231f] dark:text-[#f2f5f1]">{formatCurrency(available, 'IDR')}</strong>
      </p>
      <div>
        <label htmlFor="finance-withdraw-amount" className="block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]">
          Nominal (IDR)
        </label>
        <input
          id="finance-withdraw-amount"
          className={INPUT_CLASS}
          name="amount"
          type="number"
          min="1"
          max={available}
          step="1"
          placeholder="Contoh: 50000"
          required
        />
      </div>
      <input type="hidden" name="idempotency_key" value={key} />
      {state.message && (
        <p
          role="status"
          className={`rounded-xl border p-3 text-sm font-medium ${
            state.success
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100'
          }`}
        >
          {state.message}
        </p>
      )}
      {!state.success && <Submit>Ajukan penarikan</Submit>}
    </form>
  );
}

export function CancelForm({ withdrawal }: { withdrawal: Withdrawal }) {
  const [state, action] = useActionState(cancelWithdrawal, initialActionState);
  return (
    <form action={action} className="inline-flex items-center gap-2">
      <input type="hidden" name="id" value={withdrawal.id} />
      {state.message && <span role="status" className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">{state.message}</span>}
      <Submit variant="danger">Batalkan</Submit>
    </form>
  );
}
