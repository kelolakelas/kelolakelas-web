'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import type { SecretRotationItem } from '@/lib/platform-configurations';
import {
  rollbackSecretAction,
  rotateSecretAction,
  type ConfigActionState,
} from './actions';

const initialState: ConfigActionState = { status: 0, message: '' };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-purple-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
    >
      {pending ? 'Memproses…' : label}
    </button>
  );
}

function SecretCard({
  item,
  environment,
  integrationConfigured,
}: {
  item: SecretRotationItem;
  environment: string;
  integrationConfigured: boolean;
}) {
  const [state, rotateAction] = useActionState(rotateSecretAction, initialState);
  const [rollbackState, rollbackAction] = useActionState(rollbackSecretAction, initialState);
  const [secretValue, setSecretValue] = useState('');
  const [reason, setReason] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Always clear write-only password field via DOM ref after any action result (success or failure).
  useEffect(() => {
    if (state.status !== 0) {
      if (passwordInputRef.current) {
        passwordInputRef.current.value = '';
      }
      if (state.status === 201) {
        dialogRef.current?.close();
        router.refresh();
      }
    }
  }, [state, router]);

  useEffect(() => {
    if (rollbackState.status === 200) {
      router.refresh();
    }
  }, [rollbackState, router]);

  const def = item.definition;

  return (
    <li className="space-y-3 rounded border border-slate-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono font-semibold">{def.key}</p>
          <p className="text-xs text-slate-600">{def.description}</p>
          <p className="mt-1 text-xs text-slate-500">
            Secret Manager: <span className="font-mono">{item.gcp_secret_name}</span> · Konsumen:{' '}
            <span className="font-mono">{def.consumers.join(', ') || '(migrator Job)'}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {def.dual_key_supported && (
            <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
              dual-key
            </span>
          )}
          <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800">
            {item.status}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-700">
        <span>
          Versi desired: <strong>{item.desired_secret_version ?? '-'}</strong>
        </span>
        <span>
          Versi applied GKE: <strong>{item.applied_secret_version ?? '-'}</strong>
        </span>
        {item.previous_secret_version && (
          <span>
            Versi sebelumnya: <strong>{item.previous_secret_version}</strong>
          </span>
        )}
      </div>

      {item.deployments.length > 0 && (
        <ul aria-label={`Status rollout secret ${def.key}`} className="space-y-1 rounded bg-slate-50 p-2 text-xs">
          {item.deployments.map((dep) => (
            <li key={dep.name} className="flex items-center justify-between">
              <span className="font-mono">{dep.name}</span>
              <strong className={dep.status === 'applied' ? 'text-green-700' : 'text-amber-700'}>
                {dep.status}
              </strong>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="rounded border border-purple-300 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-900 hover:bg-purple-100"
        >
          Rotasi secret (write-only)
        </button>

        {item.previous_secret_version && (
          <form action={rollbackAction} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="environment" value={environment} />
            <input type="hidden" name="secret_key" value={def.key} />
            <input
              type="text"
              name="reason"
              required
              maxLength={500}
              placeholder="Alasan rollback secret"
              aria-label={`Alasan rollback secret ${def.key}`}
              className="rounded border px-2 py-1 text-xs"
            />
            <button
              type="submit"
              className="rounded border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100"
            >
              Rollback ke versi {item.previous_secret_version}
            </button>
          </form>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={`sec-title-${def.key}`}
        onClose={() => {
          setSecretValue('');
          if (state.status === 201) setReason('');
          triggerRef.current?.focus();
        }}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-black/50 [color-scheme:light]"
      >
        <h3 id={`sec-title-${def.key}`} className="text-base font-semibold">
          Rotasi <span className="font-mono">{def.key}</span> ({environment})
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Nilai baru dikirim sekali pakai (write-only) ke GCP Secret Manager dan tidak pernah disimpan di database atau ditampilkan kembali. Pastikan tidak ada newline di akhir nilai.
        </p>
        {!integrationConfigured && (
          <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
            Integrasi GCP Secret Manager belum dikonfigurasi pada environment ini. Pengiriman akan ditolak (fail-closed 503).
          </p>
        )}
        <form
          action={(formData) => {
            rotateAction(formData);
            setSecretValue('');
          }}
          className="mt-4 space-y-3"
        >
          <input type="hidden" name="environment" value={environment} />
          <input type="hidden" name="secret_key" value={def.key} />

          <div>
            <label htmlFor={`secret-input-${def.key}`} className="block text-xs font-medium">
              Nilai secret baru (write-only)
            </label>
            <input
              ref={passwordInputRef}
              id={`secret-input-${def.key}`}
              name="secret_value"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={secretValue}
              onChange={(e) => setSecretValue(e.target.value)}
              required
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            />
          </div>

          <div>
            <label htmlFor={`secret-reason-${def.key}`} className="block text-xs font-medium">
              Alasan rotasi (wajib untuk audit)
            </label>
            <textarea
              id={`secret-reason-${def.key}`}
              name="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              maxLength={500}
              rows={2}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <SubmitButton label="Mulai rotasi secret" />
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

export function SecretRotationPanel({
  secrets,
  environment,
  integrationConfigured,
}: {
  secrets: SecretRotationItem[];
  environment: string;
  integrationConfigured: boolean;
}) {
  return (
    <section aria-labelledby="secrets-heading" className="space-y-4">
      <div>
        <h2 id="secrets-heading" className="text-xl font-semibold">
          Rotasi Secret (GCP Secret Manager &amp; GKE CSI)
        </h2>
        <p className="text-sm text-slate-600">
          Status integrasi Secret Manager:{' '}
          <strong>{integrationConfigured ? 'Terhubung' : 'Belum dikonfigurasi (fail-closed)'}</strong>.
          Nilai plaintext tidak pernah dibaca kembali.
        </p>
      </div>
      {secrets.length === 0 ? (
        <p className="text-sm text-slate-600">Tidak ada metadata secret.</p>
      ) : (
        <ul className="space-y-3">
          {secrets.map((item) => (
            <SecretCard
              key={item.definition.key}
              item={item}
              environment={environment}
              integrationConfigured={integrationConfigured}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
