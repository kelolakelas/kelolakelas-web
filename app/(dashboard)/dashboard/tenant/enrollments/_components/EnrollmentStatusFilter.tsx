'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { ENROLLMENT_STATUS_OPTIONS, TENANT_ENROLLMENTS_PATH } from '../_lib/schema';

/**
 * Status filter for the tenant enrollment overview (KEL-33).
 *
 * The form keeps `action` for progressive enhancement and uses `router.push`
 * inside a transition on submit so disabling the `<select>` never drops its
 * value from the query string. The reset button navigates explicitly to clear
 * the query string.
 *
 * The submitted value is validated on the server by `parseEnrollmentFilters`
 * against the academic service's own vocabulary, so this control only has to
 * offer the four statuses the backend accepts.
 */
export function EnrollmentStatusFilter({
  status,
  disabled,
}: {
  status: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xs">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        action={TENANT_ENROLLMENTS_PATH}
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const params = new URLSearchParams();
          const nextStatus = formData.get('status');
          if (typeof nextStatus === 'string' && nextStatus !== '') {
            params.set('status', nextStatus);
          }
          const query = params.toString();
          startTransition(() => {
            router.push(query ? `${TENANT_ENROLLMENTS_PATH}?${query}` : TENANT_ENROLLMENTS_PATH);
          });
        }}
      >
        <div className="flex-1">
          <label
            htmlFor="enrollment-status"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
          >
            Status enrollment
          </label>
          <select
            key={status}
            id="enrollment-status"
            name="status"
            defaultValue={status}
            disabled={disabled || isPending}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 disabled:opacity-60"
          >
            <option value="">Semua status</option>
            {ENROLLMENT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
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

          {status !== '' && (
            <button
              type="button"
              onClick={() => {
                startTransition(() => {
                  router.push(TENANT_ENROLLMENTS_PATH);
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
