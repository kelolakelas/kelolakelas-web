'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { TENANT_SESSIONS_PATH } from '../_lib/schema';

/**
 * Range and class filter for the tutor session overview (KEL-137).
 *
 * The form keeps `action` for progressive enhancement and uses `router.push`
 * inside a transition on submit so disabling the `<select>` elements never
 * drops their values from the query string. The reset button navigates
 * explicitly to clear the query string.
 *
 * The submitted values are validated on the server by
 * `parseSessionFilters` against the backend's own vocabulary (`today` /
 * `week`, UUID class), so this control only has to offer the two ranges the
 * backend date window understands.
 */
export function SessionRangeFilter({
  range,
  classId,
  classOptions,
  disabled,
}: {
  range: string;
  classId: string;
  classOptions: readonly { id: string; name: string }[];
  disabled?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const filterKey = `${range}:${classId}`;

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xs">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        action={TENANT_SESSIONS_PATH}
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const params = new URLSearchParams();
          const nextRange = formData.get('range');
          const nextClassId = formData.get('class_id');
          if (typeof nextRange === 'string' && nextRange !== '') {
            params.set('range', nextRange);
          }
          if (typeof nextClassId === 'string' && nextClassId !== '') {
            params.set('class_id', nextClassId);
          }
          const query = params.toString();
          startTransition(() => {
            router.push(query ? `${TENANT_SESSIONS_PATH}?${query}` : TENANT_SESSIONS_PATH);
          });
        }}
      >
        <div className="flex-1">
          <label
            htmlFor="session-range"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
          >
            Rentang sesi
          </label>
          <select
            key={`range:${filterKey}`}
            id="session-range"
            name="range"
            defaultValue={range}
            disabled={disabled || isPending}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 disabled:opacity-60"
          >
            <option value="today">Hari ini</option>
            <option value="week">Minggu ini</option>
          </select>
        </div>

        <div className="flex-1">
          <label
            htmlFor="session-class"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
          >
            Kelas
          </label>
          <select
            key={`class:${filterKey}`}
            id="session-class"
            name="class_id"
            defaultValue={classId}
            disabled={disabled || isPending}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 disabled:opacity-60"
          >
            <option value="">Semua kelas</option>
            {classOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={disabled || isPending}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
          >
            {isPending ? 'Memuat…' : 'Terapkan'}
          </button>

          {(range !== 'today' || classId !== '') && (
            <button
              type="button"
              onClick={() => {
                startTransition(() => {
                  router.push(TENANT_SESSIONS_PATH);
                });
              }}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/60"
            >
              Atur ulang
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
