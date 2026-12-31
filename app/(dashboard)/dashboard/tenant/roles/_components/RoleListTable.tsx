'use client';

import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Permission, Role } from '../_lib/schema';
import { DeleteRoleButton } from './DeleteRoleButton';
import { RoleEditModal } from './RoleEditModal';

interface RoleListTableProps {
  roles: Role[];
  /** Permissions offered when editing a custom role. */
  availablePermissions?: Permission[];
}

export function RoleListTable({ roles, availablePermissions = [] }: RoleListTableProps) {
  const [filterTab, setFilterTab] = useState<'all' | 'system' | 'custom'>('all');
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>(null);

  const filteredRoles = useMemo(() => {
    if (filterTab === 'system') {
      return roles.filter((role) => role.is_system_role);
    }
    if (filterTab === 'custom') {
      return roles.filter((role) => !role.is_system_role);
    }
    return roles;
  }, [roles, filterTab]);

  const toggleExpand = (id: string) => {
    setExpandedRoleId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-4">
      {/* Filter Tabs Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#dfe3d7] pb-3 sm:flex-row sm:items-center dark:border-[#24342d]">
        <div>
          <h2 className="text-base font-bold text-[#17231f] dark:text-[#f2f5f1]">
            Peran Lembaga Terkonfigurasi ({roles.length})
          </h2>
          <p className="mt-0.5 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
            Tinjau peran sistem bawaan dan kebijakan akses kustom lembaga Anda.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="inline-flex rounded-xl border border-[#dfe3d7] bg-[#e9eddf] p-1 text-xs dark:border-[#24342d] dark:bg-[#141f1b]">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 font-bold transition-colors ${
              filterTab === 'all'
                ? 'bg-white text-[#17231f] shadow-xs dark:bg-[#22352b] dark:text-[#d9f25b]'
                : 'text-[#4c5b47] hover:text-[#17231f] dark:text-[#b4c4bc] dark:hover:text-[#f2f5f1]'
            }`}
          >
            Semua Peran ({roles.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('custom')}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 font-bold transition-colors ${
              filterTab === 'custom'
                ? 'bg-white text-[#17231f] shadow-xs dark:bg-[#22352b] dark:text-[#d9f25b]'
                : 'text-[#4c5b47] hover:text-[#17231f] dark:text-[#b4c4bc] dark:hover:text-[#f2f5f1]'
            }`}
          >
            Kustom ({roles.filter((r) => !r.is_system_role).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('system')}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 font-bold transition-colors ${
              filterTab === 'system'
                ? 'bg-white text-[#17231f] shadow-xs dark:bg-[#22352b] dark:text-[#d9f25b]'
                : 'text-[#4c5b47] hover:text-[#17231f] dark:text-[#b4c4bc] dark:hover:text-[#f2f5f1]'
            }`}
          >
            Sistem ({roles.filter((r) => r.is_system_role).length})
          </button>
        </div>
      </div>

      {/* Role Cards List */}
      {filteredRoles.length === 0 ? (
        <div className="space-y-2 rounded-2xl border border-dashed border-[#c8d0c5] bg-white p-8 text-center dark:border-[#2f433a] dark:bg-[#16221e]">
          <p className="text-sm font-bold text-[#17231f] dark:text-[#f2f5f1]">
            Belum ada peran pada filter ini.
          </p>
          <p className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
            Ubah tab filter atau buat peran kustom baru di bagian bawah.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRoles.map((role) => {
            const permissionsList = role.permissions || [];
            const isExpanded = expandedRoleId === role.id;
            const displayPermissions = isExpanded
              ? permissionsList
              : permissionsList.slice(0, 4);

            return (
              <div
                key={role.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dfe3d7] bg-white p-5 shadow-xs transition-all hover:border-[#486022]/40 dark:border-[#24342d] dark:bg-[#16221e] dark:hover:border-[#d9f25b]/40"
              >
                <div className="space-y-3">
                  {/* Card Title & Type Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold tracking-tight text-[#17231f] dark:text-[#f2f5f1]">
                        {role.name}
                      </h3>
                      {role.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
                          {role.description}
                        </p>
                      )}
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        role.is_system_role
                          ? 'bg-[#e4efe9] text-[#2f5246] dark:bg-[#1e352f] dark:text-[#9cd4be]'
                          : 'bg-[#eef3dd] text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]'
                      }`}
                    >
                      {role.is_system_role ? 'Peran Sistem' : 'Peran Kustom'}
                    </span>
                  </div>

                  {/* Permission Count Indicator */}
                  <div className="flex items-center gap-2 border-t border-[#eef0e9] pt-2 text-xs text-[#4c5b47] dark:border-[#24342d] dark:text-[#b4c4bc]">
                    <ShieldCheck size={15} aria-hidden="true" className="shrink-0 text-[#486022] dark:text-[#cbe65a]" />
                    <span>
                      <strong className="font-bold text-[#17231f] dark:text-[#f2f5f1]">
                        {permissionsList.length}
                      </strong>{' '}
                      izin diberikan
                    </span>
                  </div>

                  {/* Assigned Permission Pills */}
                  {permissionsList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {displayPermissions.map((perm) => (
                        <span
                          key={perm.id || perm.name}
                          className="inline-flex items-center rounded-md border border-[#dfe3d7] bg-[#f4f6ef] px-2 py-0.5 text-[11px] font-medium text-[#2c3b31] dark:border-[#2b3d35] dark:bg-[#1c2b25] dark:text-[#d5e0da]"
                        >
                          {perm.name}
                        </span>
                      ))}

                      {permissionsList.length > 4 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(role.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex min-h-[28px] items-center rounded-md bg-[#eef3dd] px-2 py-0.5 text-[11px] font-bold text-[#486022] transition-colors hover:bg-[#e1eac7] dark:bg-[#22352b] dark:text-[#d9f25b]"
                        >
                          {isExpanded
                            ? 'Ringkas'
                            : `+${permissionsList.length - 4} lainnya`}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Edit/Delete are offered for custom roles only; system roles are read-only. */}
                {!role.is_system_role && (
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#eef0e9] pt-3 dark:border-[#24342d]">
                    <RoleEditModal role={role} availablePermissions={availablePermissions} />
                    <DeleteRoleButton role={role} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
