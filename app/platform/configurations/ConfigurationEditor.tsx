'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import type { ConfigurationItem } from '@/lib/platform-configurations';
import {
  createConfigurationVersion,
  rollbackConfigurationVersion,
  type ConfigActionState,
} from './actions';

const initialState: ConfigActionState = { status: 0, message: '' };

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'applied':
      return 'bg-green-100 text-green-800';
    case 'partial':
      return 'bg-amber-100 text-amber-800';
    case 'failed':
    case 'rollback':
      return 'bg-red-100 text-red-800';
    case 'pending':
    case 'requested':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
    >
      {pending ? 'Menyimpan…' : label}
    </button>
  );
}

export function ConfigurationEditor({
  item,
  environment,
}: {
  item: ConfigurationItem;
  environment: string;
}) {
  const [state, formAction] = useActionState(createConfigurationVersion, initialState);
  const [rollbackState, rollbackAction] = useActionState(rollbackConfigurationVersion, initialState);
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState('');
  const [value, setValue] = useState(
    item.value === undefined ? '' : String(item.value)
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const def = item.definition;
  const applyMode = def.apply_mode ?? (def.sensitive ? 'rotation' : 'restart-required');
  const rolloutStatus = item.rollout_status ?? item.status;
  const desiredVersion = item.desired_version ?? item.latest_version;
  const appliedVersion = item.applied_version ?? item.last_known_good_version ?? 0;

  useEffect(() => {
    if (state.status === 201 || rollbackState.status === 201) {
      dialogRef.current?.close();
      router.refresh();
    }
  }, [state, rollbackState, router]);

  if (def.sensitive) {
    return (
      <li className="rounded border border-slate-200 bg-slate-50 p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono font-semibold">{def.key}</p>
            <p className="text-slate-600">{def.description}</p>
          </div>
          <span className="rounded bg-purple-100 px-2 py-1 text-xs font-medium text-purple-800">
            rotation (secret)
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Nilai sensitif dikelola di panel Rotasi Secret (GCP Secret Manager) di bawah dan tidak pernah ditampilkan di sini.
        </p>
      </li>
    );
  }

  return (
    <li className="space-y-3 rounded border border-slate-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono font-semibold">{def.key}</p>
          <p className="text-slate-600">{def.description}</p>
          <p className="mt-1 text-xs text-slate-500">
            Tipe: <span className="font-mono">{def.type}</span> · Default:{' '}
            <span className="font-mono">{def.default}</span> · Nilai efektif:{' '}
            <span className="font-mono">
              {item.value === undefined ? '(belum disetel)' : String(item.value)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded px-2 py-1 text-xs font-medium ${
              applyMode === 'dynamic'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-orange-100 text-orange-800'
            }`}
          >
            {applyMode}
          </span>
          <span className={`rounded px-2 py-1 text-xs font-medium ${statusBadgeClass(rolloutStatus)}`}>
            {rolloutStatus}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-700">
        <span>Versi desired: <strong>v{desiredVersion}</strong></span>
        <span>Versi applied GKE: <strong>v{appliedVersion}</strong></span>
        {item.reason && <span>Alasan terakhir: {item.reason}</span>}
      </div>

      {item.deployments && item.deployments.length > 0 && (
        <ul aria-label={`Status rollout ${def.key}`} className="space-y-1 rounded bg-slate-50 p-2 text-xs">
          {item.deployments.map((dep) => (
            <li key={dep.name} className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono">{dep.name}{dep.strategy ? ` (${dep.strategy})` : ''}</span>
              <span>
                <strong className={dep.status === 'applied' ? 'text-green-700' : 'text-amber-700'}>
                  {dep.status}
                </strong>
                {dep.replicas
                  ? ` · Ready ${dep.replicas.ready}/${dep.replicas.desired} (Updated ${dep.replicas.updated})`
                  : ''}
              </span>
            </li>
          ))}
        </ul>
      )}

      {(rolloutStatus === 'partial' || rolloutStatus === 'failed') && (
        <div role="alert" className="rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
          Rollout belum selesai di seluruh replika GKE ({rolloutStatus}). Jangan anggap versi baru aktif sampai semua Deployment berstatus applied.
          Gunakan tombol rollback ke versi stabil terakhir atau periksa event pod di GKE.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="rounded border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
        >
          Ubah nilai
        </button>

        {appliedVersion > 0 && desiredVersion > appliedVersion && (
          <form action={rollbackAction} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="environment" value={environment} />
            <input type="hidden" name="application" value={def.application} />
            <input type="hidden" name="key" value={def.key} />
            <input type="hidden" name="expected_version" value={String(desiredVersion)} />
            <input type="hidden" name="target_version" value={String(appliedVersion)} />
            <input
              type="text"
              name="reason"
              required
              maxLength={500}
              placeholder="Alasan rollback"
              aria-label={`Alasan rollback ${def.key}`}
              className="rounded border px-2 py-1 text-xs"
            />
            <button
              type="submit"
              className="rounded border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100"
            >
              Rollback ke v{appliedVersion}
            </button>
          </form>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={`cfg-title-${def.application}-${def.key}`}
        onClose={() => {
          setConfirmed(false);
          triggerRef.current?.focus();
        }}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-black/50 [color-scheme:light]"
      >
        <h3 id={`cfg-title-${def.application}-${def.key}`} className="text-base font-semibold">
          Ubah {def.application} / <span className="font-mono">{def.key}</span>
        </h3>
        <p className="mt-1 text-xs text-slate-600">{def.validation}</p>
        <form action={formAction} className="mt-4 space-y-3">
          <input type="hidden" name="environment" value={environment} />
          <input type="hidden" name="application" value={def.application} />
          <input type="hidden" name="key" value={def.key} />
          <input type="hidden" name="type" value={def.type} />
          <input type="hidden" name="apply_mode" value={applyMode} />
          <input type="hidden" name="expected_version" value={String(desiredVersion)} />
          <input type="hidden" name="confirmed" value={confirmed ? 'true' : 'false'} />

          <div>
            <label htmlFor={`val-${def.application}-${def.key}`} className="block text-xs font-medium">
              Nilai baru ({def.type})
            </label>
            {def.type === 'boolean' ? (
              <select
                id={`val-${def.application}-${def.key}`}
                name="value"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <option value="">Pilih nilai</option>
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
            ) : (
              <input
                id={`val-${def.application}-${def.key}`}
                name="value"
                type={def.type === 'integer' ? 'number' : def.type === 'url' ? 'url' : 'text'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required={def.required}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              />
            )}
          </div>

          <div>
            <label htmlFor={`reason-${def.application}-${def.key}`} className="block text-xs font-medium">
              Alasan perubahan (wajib untuk audit)
            </label>
            <textarea
              id={`reason-${def.application}-${def.key}`}
              name="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              maxLength={500}
              rows={2}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            />
          </div>

          {applyMode === 'restart-required' && (
            <label className="flex items-start gap-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                required
                className="mt-0.5"
              />
              <span>
                Saya memahami perubahan ini berstatus <strong>restart-required</strong> dan akan memicu rollout restart terkontrol pada Deployment GKE terkait.
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <SubmitButton label="Simpan versi baru" />
          </div>
        </form>
      </dialog>

      {state.message && (
        <p role="status" aria-live="polite" className="text-xs text-slate-800">
          {state.message}
        </p>
      )}
      {rollbackState.message && (
        <p role="status" aria-live="polite" className="text-xs text-slate-800">
          {rollbackState.message}
        </p>
      )}
    </li>
  );
}
