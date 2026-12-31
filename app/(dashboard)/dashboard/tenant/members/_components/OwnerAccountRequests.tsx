import { readCreatorRequests } from '@/lib/creator-requests';
import { RequestForm } from '../../creator-requests/RequestForm';

export async function OwnerAccountRequests() {
  const result = await readCreatorRequests(false);
  // Identity checks the caller's live Creator membership; never infer it from
  // a decoded token, member:read, or the ability to invite ordinary members.
  if (result.status === 401 || result.status === 403) return null;

  return (
    <section
      id="owner-account-request"
      aria-labelledby="owner-account-request-title"
      className="space-y-4 rounded-2xl border border-[#dfe3d7] bg-white p-5 text-[#17231f] shadow-xs sm:p-6 dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]"
    >
      <div className="space-y-1">
        <h2 id="owner-account-request-title" className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">
          Owner Account Request
        </h2>
        <p className="text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
          Ajukan penambahan akun pemilik (Creator) baru untuk lembaga ini. Pengajuan akan ditinjau oleh admin platform.
        </p>
      </div>
      {result.status !== 200 ? (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
        >
          {result.message}
        </p>
      ) : (
        <div className="space-y-4">
          <details className="rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-4 dark:border-[#2b3d35] dark:bg-[#1c2b25]">
            <summary className="text-sm font-bold text-[#17231f] dark:text-[#f2f5f1]">
              + Ajukan akun pemilik baru
            </summary>
            <div className="mt-4">
              <RequestForm />
            </div>
          </details>

          <section aria-label="Status pengajuan akun pemilik" className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4c5b47] dark:text-[#b4c4bc]">
              Riwayat Status
            </h3>
            {result.data.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#c8d0c5] bg-[#f8f7f3] p-4 text-sm text-[#4c5b47] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#b4c4bc]">
                Belum ada pengajuan akun pemilik.
              </p>
            ) : (
              <ul className="space-y-3">
                {result.data.map(item => (
                  <li
                    key={item.id}
                    className="break-words rounded-xl border border-[#dfe3d7] bg-[#f8f7f3] p-4 text-sm dark:border-[#2b3d35] dark:bg-[#101916]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="font-bold text-[#17231f] dark:text-[#f2f5f1]">{item.target_email}</strong>
                      <span className="rounded-full bg-[#eef3dd] px-2.5 py-0.5 text-xs font-bold text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-[#4c5b47] dark:text-[#b4c4bc]">{item.reason}</p>
                    {item.rejection_reason && (
                      <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-300">
                        Alasan penolakan: {item.rejection_reason}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
