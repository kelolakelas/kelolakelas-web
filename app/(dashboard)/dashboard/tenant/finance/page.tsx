import type { Metadata } from 'next';
import Link from 'next/link';
import { formatCurrency } from '@/lib/payment-status';
import { readTenantNav } from '../_queries/membership';
import { AccountForm, CancelForm, WithdrawalForm } from './_components/FinanceForms';
import { FINANCE_PATH, parsePage, type FinanceRead } from './_lib/finance';
import { readAccounts, readLedger, readWallet, readWithdrawals } from './_queries/finance';

export const metadata: Metadata = {
  title: 'Keuangan - KelolaKelas',
  description: 'Lihat saldo dompet, mutasi, rekening pencairan, dan pengajuan penarikan lembaga.',
  alternates: {
    canonical: '/dashboard/tenant/finance',
  },
};

const CARD_CLASS =
  'rounded-2xl border border-[#dfe3d7] bg-white p-5 sm:p-6 text-[#17231f] shadow-xs dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]';

interface Props { searchParams: Promise<Record<string, string | string[] | undefined>> }

function Failure({ state }: { state: FinanceRead<unknown>['state'] }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
    >
      {state === 'forbidden'
        ? 'Anda tidak memiliki akses untuk melihat data ini.'
        : 'Data keuangan tidak dapat dimuat. Muat ulang halaman dan coba lagi.'}
    </p>
  );
}

function Pages({ page, total, kind }: { page: number; total: number; kind: 'ledger' | 'withdrawals' }) {
  const link = (next: number) => `${FINANCE_PATH}?${kind}=${next}`;
  return (
    <nav
      aria-label={kind === 'ledger' ? 'Halaman mutasi' : 'Halaman penarikan'}
      className="mt-4 flex items-center gap-4 border-t border-[#eef0e9] pt-4 text-sm dark:border-[#24342d]"
    >
      {page > 1 && (
        <Link className="font-bold text-[#486022] hover:underline dark:text-[#cbe65a]" href={link(page - 1)}>
          ← Sebelumnya
        </Link>
      )}
      <span className="text-[#4c5b47] dark:text-[#b4c4bc]">
        Halaman {page} dari {Math.max(1, total)}
      </span>
      {page < total && (
        <Link className="font-bold text-[#486022] hover:underline dark:text-[#cbe65a]" href={link(page + 1)}>
          Berikutnya →
        </Link>
      )}
    </nav>
  );
}

export default async function FinancePage({ searchParams }: Props) {
  const params = await searchParams;
  const ledgerPage = parsePage(params.ledger);
  const withdrawalPage = parsePage(params.withdrawals);
  const [membership, wallet, ledger] = await Promise.all([readTenantNav(), readWallet(), readLedger(ledgerPage)]);
  const canWithdraw = membership.state === 'ok' && membership.membership.permissions.includes('billing:withdraw');
  const [accounts, withdrawals] = canWithdraw ? await Promise.all([readAccounts(), readWithdrawals(withdrawalPage)]) : [null, null];

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[#dfe3d7] dark:border-[#24342d]">
        <h1 className="text-2xl font-black tracking-[-0.03em] text-[#17231f] dark:text-[#f2f5f1]">
          Keuangan
        </h1>
        <p className="mt-1 text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
          Saldo, mutasi, rekening pencairan, dan pengajuan penarikan lembaga.
        </p>
      </header>

      <section className={CARD_CLASS}>
        <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">Saldo</h2>
        {wallet.state === 'ok' ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-4 dark:border-[#2b3d35] dark:bg-[#1c2b25]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4c5b47] dark:text-[#b4c4bc]">
                Tersedia
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums text-[#17231f] dark:text-[#f2f5f1]">
                {formatCurrency(wallet.data.available_balance, 'IDR')}
              </p>
            </div>
            <div className="rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-4 dark:border-[#2b3d35] dark:bg-[#1c2b25]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4c5b47] dark:text-[#b4c4bc]">
                Tertahan
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums text-[#17231f] dark:text-[#f2f5f1]">
                {formatCurrency(wallet.data.pending_balance, 'IDR')}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <Failure state={wallet.state} />
          </div>
        )}
      </section>

      <section className={CARD_CLASS}>
        <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">Mutasi</h2>
        {ledger.state !== 'ok' ? (
          <div className="mt-4">
            <Failure state={ledger.state} />
          </div>
        ) : (
          <>
            {ledger.data.items.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-[#c8d0c5] bg-[#f8f7f3] p-6 text-center text-sm text-[#4c5b47] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#b4c4bc]">
                Belum ada mutasi.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#eef0e9] dark:divide-[#24342d]">
                {ledger.data.items.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <div>
                      <strong className="font-bold text-[#17231f] dark:text-[#f2f5f1]">{item.entry_type}</strong>
                      <p className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">{item.description || item.created_at}</p>
                    </div>
                    <span className="font-bold tabular-nums text-[#17231f] dark:text-[#f2f5f1]">
                      {formatCurrency(item.amount, 'IDR')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Pages page={ledgerPage} total={ledger.data.pagination.total_pages} kind="ledger" />
          </>
        )}
      </section>

      {membership.state !== 'ok' && <Failure state={membership.state === 'forbidden' ? 'forbidden' : 'error'} />}

      {canWithdraw && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={`${CARD_CLASS} space-y-5`}>
            <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">Rekening pencairan</h2>
            {accounts?.state !== 'ok' ? (
              <Failure state={accounts?.state || 'error'} />
            ) : (
              <>
                {accounts.data.items.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#c8d0c5] bg-[#f8f7f3] p-4 text-center text-sm text-[#4c5b47] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#b4c4bc]">
                    Belum ada rekening pencairan.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#eef0e9] dark:divide-[#24342d]">
                    {accounts.data.items.map((account) => (
                      <li key={account.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <div>
                          <span className="font-bold text-[#17231f] dark:text-[#f2f5f1]">{account.bank_code}</span>
                          <span className="text-[#4c5b47] dark:text-[#b4c4bc]"> · {account.account_name} · </span>
                          <span className="font-mono text-[#17231f] dark:text-[#f2f5f1]">{account.account_number}</span>
                        </div>
                        {account.is_primary && (
                          <span className="rounded-full bg-[#eef3dd] px-2.5 py-0.5 text-xs font-bold text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
                            Utama
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="border-t border-[#eef0e9] pt-5 dark:border-[#24342d]">
                  <AccountForm />
                </div>
              </>
            )}
          </section>

          <section className={`${CARD_CLASS} space-y-5`}>
            <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">Penarikan</h2>
            {wallet.state === 'ok' && accounts?.state === 'ok' && accounts.data.items.some((account) => account.is_primary) && (
              <WithdrawalForm available={wallet.data.available_balance} />
            )}
            {accounts?.state === 'ok' && !accounts.data.items.some((account) => account.is_primary) && (
              <p className="rounded-xl border border-[#dfe3d7] bg-[#f4f6ef] p-4 text-sm text-[#4c5b47] dark:border-[#2b3d35] dark:bg-[#1c2b25] dark:text-[#b4c4bc]">
                Tambahkan rekening utama sebelum mengajukan penarikan.
              </p>
            )}
            {withdrawals?.state !== 'ok' ? (
              <Failure state={withdrawals?.state || 'error'} />
            ) : (
              <>
                {withdrawals.data.items.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#c8d0c5] bg-[#f8f7f3] p-4 text-center text-sm text-[#4c5b47] dark:border-[#2f433a] dark:bg-[#101916] dark:text-[#b4c4bc]">
                    Belum ada pengajuan penarikan.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#eef0e9] dark:divide-[#24342d]">
                    {withdrawals.data.items.map((withdrawal) => (
                      <li key={withdrawal.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                        <div>
                          <strong className="font-bold tabular-nums text-[#17231f] dark:text-[#f2f5f1]">
                            {formatCurrency(withdrawal.amount, 'IDR')}
                          </strong>
                          <span className="ml-2 rounded-full bg-[#eef3dd] px-2 py-0.5 text-xs font-semibold text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
                            {withdrawal.status}
                          </span>
                          <p className="mt-0.5 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">
                            {withdrawal.bank_code} · <span className="font-mono">{withdrawal.account_number}</span>
                          </p>
                        </div>
                        {withdrawal.status === 'requested' && <CancelForm withdrawal={withdrawal} />}
                      </li>
                    ))}
                  </ul>
                )}
                <Pages page={withdrawalPage} total={withdrawals.data.pagination.total_pages} kind="withdrawals" />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
