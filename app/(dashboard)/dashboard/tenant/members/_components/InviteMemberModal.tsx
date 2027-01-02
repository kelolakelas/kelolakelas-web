'use client';

import { useId, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { ModalDialog } from '@/components/ModalDialog';
import type { ActionResponse } from '../_actions/actions';
import type { Role } from '../_schemas/schema';
import { InviteMemberForm } from './InviteMemberForm';

interface InviteMemberModalProps {
  roles: Role[];
}

export function InviteMemberModal({ roles }: InviteMemberModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  // The modal closes on a fully delivered invitation only. When the backend
  // stored the invitation but the email failed (emailSent === false, KEL-36),
  // the form stays open so the tenant reads the warning and can retry later.
  const handleInviteSuccess = (state: ActionResponse) => {
    if (state.emailSent !== false) {
      setIsOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#17231f] px-5 py-2.5 text-sm font-bold text-[#f8f7f3] shadow-xs transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] dark:bg-[#d9f25b] dark:text-[#17231f] dark:hover:bg-[#cde84c]"
      >
        <Plus size={18} aria-hidden="true" />
        <span>Undang Anggota</span>
      </button>

      {isOpen && (
        <ModalDialog labelledBy={titleId} onClose={() => setIsOpen(false)} className="p-4">
          <div className="w-full max-w-lg space-y-4 rounded-2xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-2xl dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]">
            <div className="flex items-start justify-between gap-3 border-b border-[#eef0e9] pb-3 dark:border-[#24342d]">
              <div>
                <h2 id={titleId} className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">
                  Undang Anggota Baru
                </h2>
                <p className="mt-0.5 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
                  Kirim undangan email untuk menambahkan anggota tim ke lembaga Anda.
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setIsOpen(false)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#4c5b47] hover:bg-[#f4f6ef] dark:text-[#b4c4bc] dark:hover:bg-[#1c2b25]"
                aria-label="Tutup modal undangan"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <InviteMemberForm
              roles={roles}
              onSuccess={handleInviteSuccess}
            />
          </div>
        </ModalDialog>
      )}
    </>
  );
}
