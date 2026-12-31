'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { requestCreator, type CreatorActionState } from './actions';

const initial: CreatorActionState = { status: 0, message: '' };

const FIELD_CLASS =
  'mt-1.5 block min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3.5 py-2.5 text-sm text-[#17231f] placeholder:text-[#65726c] focus:border-[#486022] focus:outline-none focus:ring-2 focus:ring-[#486022]/25 dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1] dark:placeholder:text-[#8ea097] dark:focus:border-[#d9f25b]';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#17231f] px-5 py-2.5 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] disabled:opacity-50 dark:bg-[#d9f25b] dark:text-[#17231f] dark:hover:bg-[#cde84c]"
    >
      {pending ? 'Mengirim…' : 'Kirim Pengajuan'}
    </button>
  );
}

export function RequestForm() {
  const [state, action] = useActionState(requestCreator, initial);
  return (
    <form action={action} className="space-y-4 rounded-xl border border-[#dfe3d7] bg-white p-4 sm:p-5 dark:border-[#24342d] dark:bg-[#16221e]">
      <h3 className="text-sm font-bold text-[#17231f] dark:text-[#f2f5f1]">Formulir Pengajuan Akun Pemilik</h3>
      <div>
        <label htmlFor="target_email" className="block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]">
          Email tujuan
        </label>
        <input
          id="target_email"
          name="target_email"
          type="email"
          required
          maxLength={255}
          placeholder="calon-pemilik@lembaga.id"
          className={FIELD_CLASS}
        />
      </div>
      <div>
        <label htmlFor="reason" className="block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]">
          Alasan pengajuan
        </label>
        <textarea
          id="reason"
          name="reason"
          required
          maxLength={2000}
          rows={3}
          placeholder="Jelaskan mengapa akun ini membutuhkan akses pemilik."
          className={FIELD_CLASS}
        />
      </div>
      <Submit />
      {state.message && (
        <p role="status" aria-live="polite" className="rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-3 text-sm font-medium text-[#17231f] dark:border-[#2b3d35] dark:bg-[#1c2b25] dark:text-[#f2f5f1]">
          {state.message}
        </p>
      )}
    </form>
  );
}
