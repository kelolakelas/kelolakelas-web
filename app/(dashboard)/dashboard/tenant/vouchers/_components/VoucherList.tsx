'use client';

import { useActionState, useState } from 'react';
import { deleteTenantVoucher, updateTenantVoucher } from '../_actions/voucherActions';
import { voucherDiscountLabel, voucherUsageLabel, type TenantVoucher, type VoucherActionResponse } from '../_lib/schema';
import { VoucherForm } from './VoucherForm';

const initialState: VoucherActionResponse = { success: false, message: '' };

function VoucherRow({ voucher }: { voucher: TenantVoucher }) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteState, deleteAction, deleting] = useActionState(deleteTenantVoucher, initialState);
  const [toggleState, toggleAction, toggling] = useActionState(updateTenantVoucher, initialState);

  return (
    <li className="space-y-3 rounded-2xl border border-[#dfe3d7] bg-white p-4 text-[#17231f] shadow-xs dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#17231f] dark:text-[#f2f5f1]">{voucher.code}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                voucher.is_active
                  ? 'bg-[#e9f5df] text-[#356318] dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-[#f4f6ef] text-[#4c5b47] dark:bg-[#1c2b25] dark:text-[#b4c4bc]'
              }`}
            >
              {voucher.is_active ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
            {voucherDiscountLabel(voucher)} diskon · Dipakai {voucherUsageLabel(voucher)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEditing(!editing)}
            className="min-h-9 rounded-full border border-[#c8d0c5] px-3.5 py-1.5 text-xs font-bold text-[#17231f] hover:bg-[#f4f6ef] dark:border-[#2f433a] dark:text-[#f2f5f1] dark:hover:bg-[#1c2b25]"
          >
            {editing ? 'Tutup editor' : 'Ubah'}
          </button>
          <form action={toggleAction}>
            <input type="hidden" name="voucherId" value={voucher.id} />
            <input type="hidden" name="is_active" value={String(!voucher.is_active)} />
            <button
              type="submit"
              disabled={toggling}
              className="min-h-9 rounded-full border border-[#c8d0c5] px-3.5 py-1.5 text-xs font-bold text-[#17231f] hover:bg-[#f4f6ef] disabled:opacity-50 dark:border-[#2f433a] dark:text-[#f2f5f1] dark:hover:bg-[#1c2b25]"
            >
              {voucher.is_active ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
          </form>
          {voucher.current_uses === 0 && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-9 rounded-full border border-red-300 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/40"
            >
              Hapus
            </button>
          )}
        </div>
      </div>
      {toggleState.message && <p role={toggleState.success ? 'status' : 'alert'} className="text-xs">{toggleState.message}</p>}
      {editing && <VoucherForm voucher={voucher} onCancel={() => setEditing(false)} />}
      {confirmDelete && (
        <div role="group" aria-label={`Hapus voucher ${voucher.code}`} className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
          <p>Hapus {voucher.code}? Tindakan ini tidak dapat dibatalkan. Jika voucher sudah pernah dipakai, nonaktifkan saja.</p>
          <form action={deleteAction} className="mt-3 flex gap-2">
            <input type="hidden" name="voucherId" value={voucher.id} />
            <input type="hidden" name="voucherCode" value={voucher.code} />
            <button type="submit" disabled={deleting} className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50">
              Konfirmasi hapus
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-full border border-[#c8d0c5] bg-white px-4 py-1.5 text-xs font-bold text-[#17231f] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1]"
            >
              Batal
            </button>
          </form>
          {deleteState.message && <p role={deleteState.success ? 'status' : 'alert'} className="mt-2 text-xs">{deleteState.message}</p>}
        </div>
      )}
    </li>
  );
}

export function VoucherList({ vouchers }: { vouchers: TenantVoucher[] }) {
  if (vouchers.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[#c8d0c5] bg-white p-8 text-center text-sm text-[#4c5b47] dark:border-[#2f433a] dark:bg-[#16221e] dark:text-[#b4c4bc]">
        Belum ada voucher. Buat voucher untuk menawarkan diskon.
      </p>
    );
  }
  return <ul className="space-y-3">{vouchers.map((voucher) => <VoucherRow key={voucher.id} voucher={voucher} />)}</ul>;
}
