'use client';

import { useActionState, useId, useState } from 'react';
import { Users, X } from 'lucide-react';
import { ModalDialog } from '@/components/ModalDialog';
import { updateMemberRole, type ActionResponse } from '../_actions/actions';
import type { Member, Role } from '../_schemas/schema';
import { RemoveMemberButton } from './RemoveMemberButton';

interface MembersTableProps {
  members: Member[];
  roles: Role[];
  currentUserId?: string | null;
}

const initialActionState: ActionResponse = {
  success: false,
  message: '',
};

const VISIBLE_PERMISSIONS_LIMIT = 4;

function PermissionBadges({ permissions }: { permissions: Array<{ id: string; name: string }> }) {
  const [expanded, setExpanded] = useState(false);

  if (permissions.length === 0) {
    return <span className="text-xs italic text-[#5c6d56] dark:text-[#8fa399]">Tidak ada izin eksplisit</span>;
  }

  const shown = expanded ? permissions : permissions.slice(0, VISIBLE_PERMISSIONS_LIMIT);
  const remaining = permissions.length - VISIBLE_PERMISSIONS_LIMIT;

  return (
    <div className="flex flex-wrap items-center gap-1.5 max-w-sm">
      {shown.map((perm) => (
        <span
          key={perm.id}
          className="inline-flex items-center rounded-md border border-[#dfe3d7] bg-[#f4f6ef] px-2 py-0.5 text-[11px] font-medium text-[#2c3b31] dark:border-[#2b3d35] dark:bg-[#1c2b25] dark:text-[#d5e0da]"
        >
          {perm.name}
        </span>
      ))}
      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className="inline-flex items-center rounded-md bg-[#eef3dd] px-2 py-0.5 text-[11px] font-bold text-[#486022] transition-colors hover:bg-[#e1eac7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b] dark:hover:bg-[#2a4236]"
        >
          {expanded ? 'Ringkas' : `+${remaining} lainnya`}
        </button>
      )}
    </div>
  );
}

function statusLabel(status: string): string {
  if (status === 'active') return 'Aktif';
  if (status === 'pending') return 'Menunggu';
  return status;
}

export function MembersTable({ members, roles, currentUserId = null }: MembersTableProps) {
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const editTitleId = useId();
  const [removalMessage, setRemovalMessage] = useState('');
  const [updateState, updateFormAction, isPending] = useActionState(
    updateMemberRole,
    initialActionState
  );
  const isOwnRow = (member: Member) =>
    Boolean(currentUserId) && member.user_id?.toLowerCase() === currentUserId?.toLowerCase();

  const removalStatus = (
    <p role="status" className={removalMessage ? 'text-sm font-medium text-emerald-700 dark:text-emerald-300' : 'sr-only'}>
      {removalMessage}
    </p>
  );

  if (!members || members.length === 0) {
    return (
      <div className="space-y-4">
        {removalStatus}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#c8d0c5] bg-white p-8 text-center dark:border-[#2f433a] dark:bg-[#16221e]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef3dd] text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
            <Users size={22} aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-[#17231f] dark:text-[#f2f5f1]">Belum Ada Anggota</h2>
          <p className="mt-1 max-w-sm text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Belum ada anggota lembaga yang terdaftar. Gunakan tombol undangan untuk menambahkan anggota tim.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {removalStatus}
      {/* Mobile Stacked Cards Layout */}
      <div className="block md:hidden space-y-3">
        {members.map((member) => {
          const roleName = member.role?.name || member.role_id || 'Anggota';
          const permissions = member.permissions || member.role?.permissions || [];
          const status = member.status || 'active';

          return (
            <div
              key={member.id}
              className="rounded-2xl border border-[#dfe3d7] bg-white p-4 shadow-xs space-y-3 dark:border-[#24342d] dark:bg-[#16221e]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#17231f] dark:text-[#f2f5f1] truncate">
                    {member.first_name} {member.last_name}
                  </h3>
                  <p className="text-xs text-[#4c5b47] dark:text-[#b4c4bc] truncate">{member.email}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    status === 'active'
                      ? 'bg-[#e9f5df] text-[#356318] dark:bg-emerald-950/60 dark:text-emerald-300'
                      : status === 'pending'
                      ? 'bg-[#fff3ca] text-[#76520b] dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-[#f4f6ef] text-[#4c5b47] dark:bg-[#1c2b25] dark:text-[#b4c4bc]'
                  }`}
                >
                  {statusLabel(status)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#eef0e9] pt-2 dark:border-[#24342d]">
                <span className="text-xs font-semibold text-[#4c5b47] dark:text-[#b4c4bc]">Peran:</span>
                <span className="inline-flex items-center rounded-md bg-[#eef3dd] px-2 py-0.5 text-xs font-bold text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
                  {roleName}
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#4c5b47] dark:text-[#b4c4bc]">
                  Izin ({permissions.length}):
                </span>
                <PermissionBadges permissions={permissions} />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMember(member)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#c8d0c5] bg-white px-4 py-2 text-xs font-bold text-[#17231f] transition-colors hover:bg-[#f4f6ef] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1] dark:hover:bg-[#1c2b25]"
                >
                  Edit Role
                </button>
                {!isOwnRow(member) && (
                  <RemoveMemberButton member={member} idPrefix="mobile" onRemoved={setRemovalMessage} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Data Table Layout */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#dfe3d7] bg-white shadow-xs dark:border-[#24342d] dark:bg-[#16221e]">
        <table className="w-full text-left text-sm text-[#3c4b41] dark:text-[#d5e0da]">
          <thead className="border-b border-[#dfe3d7] bg-[#f4f6ef] text-xs font-bold uppercase tracking-wider text-[#4c5b47] dark:border-[#24342d] dark:bg-[#121c18] dark:text-[#b4c4bc]">
            <tr>
              <th scope="col" className="px-6 py-3.5">
                Anggota
              </th>
              <th scope="col" className="px-6 py-3.5">
                Peran
              </th>
              <th scope="col" className="px-6 py-3.5">
                Izin
              </th>
              <th scope="col" className="px-6 py-3.5">
                Status
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef0e9] dark:divide-[#24342d]">
            {members.map((member) => {
              const roleName = member.role?.name || member.role_id || 'Anggota';
              const permissions = member.permissions || member.role?.permissions || [];
              const status = member.status || 'active';

              return (
                <tr
                  key={member.id}
                  className="transition-colors hover:bg-[#f8f7f3]/70 dark:hover:bg-[#1c2b25]/60"
                >
                  <td className="px-6 py-4 align-top whitespace-nowrap">
                    <div className="font-bold text-[#17231f] dark:text-[#f2f5f1]">
                      {member.first_name} {member.last_name}
                    </div>
                    <div className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">{member.email}</div>
                  </td>
                  <td className="px-6 py-4 align-top whitespace-nowrap">
                    <span className="inline-flex items-center rounded-md bg-[#eef3dd] px-2.5 py-1 text-xs font-bold text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
                      {roleName}
                    </span>
                  </td>
                  <td className="px-6 py-4 align-top">
                    <PermissionBadges permissions={permissions} />
                  </td>
                  <td className="px-6 py-4 align-top whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        status === 'active'
                          ? 'bg-[#e9f5df] text-[#356318] dark:bg-emerald-950/60 dark:text-emerald-300'
                          : status === 'pending'
                          ? 'bg-[#fff3ca] text-[#76520b] dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-[#f4f6ef] text-[#4c5b47] dark:bg-[#1c2b25] dark:text-[#b4c4bc]'
                      }`}
                    >
                      {statusLabel(status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 align-top whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingMember(member)}
                        className="inline-flex min-h-10 items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-bold text-[#486022] transition-colors hover:bg-[#eef3dd] dark:text-[#cbe65a] dark:hover:bg-[#22352b]"
                      >
                        Edit Role
                      </button>
                      {!isOwnRow(member) && (
                        <RemoveMemberButton member={member} idPrefix="desktop" onRemoved={setRemovalMessage} />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit Role Modal */}
      {editingMember && (
        <ModalDialog labelledBy={editTitleId} onClose={() => setEditingMember(null)} className="p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-xl dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]">
            <div className="flex items-center justify-between gap-2">
              <h3 id={editTitleId} className="text-lg font-bold">
                Ubah Peran · {editingMember.first_name} {editingMember.last_name}
              </h3>
              <button
                type="button"
                autoFocus
                onClick={() => setEditingMember(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#4c5b47] hover:bg-[#f4f6ef] dark:text-[#b4c4bc] dark:hover:bg-[#1c2b25]"
                aria-label="Tutup modal"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {updateState.message && (
              <div
                className={`rounded-xl p-3 text-xs font-medium ${
                  updateState.success
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200'
                }`}
              >
                {updateState.message}
              </div>
            )}

            <form action={updateFormAction} className="space-y-4">
              <input type="hidden" name="memberId" value={editingMember.id} />

              <div>
                <label
                  htmlFor="modal-roleId"
                  className="mb-1.5 block text-sm font-semibold text-[#17231f] dark:text-[#f2f5f1]"
                >
                  Pilih Peran Baru
                </label>
                <select
                  id="modal-roleId"
                  name="roleId"
                  defaultValue={editingMember.role?.id || editingMember.role_id || ''}
                  required
                  className="block min-h-11 w-full rounded-xl border border-[#c8d0c5] bg-white px-3.5 py-2 text-sm text-[#17231f] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#f2f5f1]"
                >
                  <option value="">-- Pilih Peran --</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#c8d0c5] px-5 py-2 text-sm font-bold text-[#17231f] hover:bg-[#f4f6ef] dark:border-[#2f433a] dark:text-[#f2f5f1] dark:hover:bg-[#1c2b25]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#17231f] px-5 py-2 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f] disabled:opacity-50 dark:bg-[#d9f25b] dark:text-[#17231f] dark:hover:bg-[#cde84c]"
                >
                  {isPending ? 'Menyimpan...' : 'Simpan Peran'}
                </button>
              </div>
            </form>
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
