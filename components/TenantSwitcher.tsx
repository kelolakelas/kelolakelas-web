'use client';

import { useId, useState } from 'react';
import { switchTenant } from '@/lib/tenant-session-actions';
import { publishContext, readBrowserTenantScope } from '@/lib/tenant-context-events';
import type { TenantChoice } from '@/lib/tenant-session';

export function TenantSwitcher({ choices, activeTenant, error, scope }: {
  choices: TenantChoice[]; activeTenant: string; error: boolean; scope: string | null;
}) {
  const id = useId();
  const [selected, setSelected] = useState(activeTenant);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const current = choices.find(choice => choice.tenant_id === activeTenant);

  async function changeTenant() {
    if (!scope || !navigator.locks) { setMessage('Browser ini belum mendukung perpindahan tenant yang aman. Gunakan browser terbaru.'); return; }
    await navigator.locks.request('kelolakelas-tenant-switch', { ifAvailable: true }, async lock => {
      if (!lock) { setMessage('Perpindahan tenant sedang berlangsung pada tab lain.'); return; }
      try { publishContext({ phase: 'switching', scope: scope! }); }
      catch { setMessage('Izinkan penyimpanan browser agar perubahan tenant dapat diselaraskan antar tab.'); return; }
      try {
        const result = await switchTenant(scope!, selected);
        publishContext({ phase: 'ready', scope: result.scope || scope!, error: result.ok ? undefined : result.message });
        window.location.replace('/dashboard/tenant');
      } catch {
        // A lost response may have set cookies. Recovery always re-reads them.
        let actualScope: string | null = scope;
        try { actualScope = await readBrowserTenantScope(); } catch { /* The next document keeps a mismatching scope blocked until revalidation. */ }
        try { publishContext({ phase: 'ready', scope: actualScope || '', error: 'Perpindahan belum dapat dikonfirmasi. Periksa tenant aktif sebelum melanjutkan.' }); } catch { /* A full navigation still resets the UI if storage becomes unavailable. */ }
        window.location.replace('/dashboard/tenant');
      }
    });
  }

  if (error) return <div role="alert" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">Pilihan tenant belum dapat dimuat. <button type="button" onClick={() => window.location.reload()} className="font-bold underline">Coba lagi</button></div>;
  return <section aria-label="Tenant aktif" className="mb-6 space-y-3 rounded-2xl border border-[#dfe3d7] bg-white px-4 py-3.5 text-[#17231f] shadow-xs dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]">
    <p className="text-sm"><strong className="font-bold">{current?.tenant_name || 'Tidak ada membership aktif'}</strong>{current && <span className="text-[#4c5b47] dark:text-[#b4c4bc]"> · {current.role_name}</span>}</p>
    {choices.length > 1 && <form onSubmit={event => { event.preventDefault(); setConfirming(true); }} className="flex flex-wrap items-end gap-3">
      <label htmlFor={id} className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold text-[#4c5b47] dark:text-[#b4c4bc]">Pilih lembaga
        <select id={id} value={selected} onChange={event => { setSelected(event.target.value); setConfirming(false); }} className="min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3 py-2 text-sm text-[#17231f] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1]">
          {choices.map(choice => <option key={choice.tenant_id} value={choice.tenant_id}>{choice.tenant_name} · {choice.role_name} ({choice.tenant_id.slice(-8)})</option>)}
        </select>
      </label>
      <button type="submit" disabled={selected === activeTenant} className="min-h-11 rounded-full bg-[#17231f] px-5 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f] disabled:opacity-50 dark:bg-[#d9f25b] dark:text-[#17231f] dark:hover:bg-[#cde84c]">Beralih lembaga</button>
    </form>}
    {confirming && <div role="alert" className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">
      <p>Peralihan akan memuat ulang dashboard pada semua tab. Simpan perubahan yang belum disimpan sebelum melanjutkan.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => { void changeTenant(); }} className="min-h-11 rounded-full bg-[#17231f] px-4 font-bold text-[#f8f7f3] dark:bg-[#d9f25b] dark:text-[#17231f]">Lanjutkan beralih</button>
        <button type="button" onClick={() => setConfirming(false)} className="min-h-11 rounded-full border border-amber-400 px-4 font-semibold">Batal</button>
      </div>
    </div>}
    {message && <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{message}</p>}
  </section>;
}
