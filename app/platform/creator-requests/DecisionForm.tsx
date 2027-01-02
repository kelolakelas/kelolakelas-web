'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { decideCreatorRequest } from './actions';
import type { CreatorActionState } from '@/app/(dashboard)/dashboard/tenant/creator-requests/actions';

const initial: CreatorActionState = { status: 0, message: '' };

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="rounded bg-blue-600 px-4 py-3 text-white disabled:opacity-50">{pending ? 'Saving…' : 'Confirm decision'}</button>;
}

export function DecisionForm({ id, email }: { id: string; email: string }) {
  const [state, action] = useActionState(decideCreatorRequest, initial);
  const [decision, setDecision] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (state.status === 200 && dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, [state.status]);

  return <div className="space-y-3 rounded border p-4">
    <p>Target: {email}</p>
    <button
      ref={triggerRef}
      type="button"
      onClick={() => dialogRef.current?.showModal()}
      className="rounded bg-blue-600 px-4 py-3 text-white"
    >
      Review decision
    </button>
    <dialog
      ref={dialogRef}
      aria-labelledby={`creator-decision-title-${id}`}
      onClose={() => triggerRef.current?.focus()}
      className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-black/50 [color-scheme:light]"
    >
      <h2 id={`creator-decision-title-${id}`} className="text-lg font-bold text-slate-900">Confirm decision for {email}?</h2>
      <form action={action} className="mt-4 space-y-4">
        <input type="hidden" name="id" value={id} />
        <div><label htmlFor={`decision-${id}`} className="mb-1 block text-sm font-medium text-slate-700">Decision</label><select id={`decision-${id}`} name="decision" required value={decision} onChange={(event) => setDecision(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"><option value="">Select decision</option><option value="approve">Approve</option><option value="reject">Reject</option></select></div>
        <div><label htmlFor={`reason-${id}`} className="mb-1 block text-sm font-medium text-slate-700">Rejection reason (required for rejection)</label><textarea id={`reason-${id}`} name="reason" required={decision === 'reject'} maxLength={2000} rows={3} className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" /></div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={() => dialogRef.current?.close()} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
          <Submit />
        </div>
        {state.message && <p role="status" aria-live="polite">{state.message}</p>}
      </form>
    </dialog>
  </div>;
}
