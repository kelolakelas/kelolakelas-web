import { formatCurrency } from '@/lib/payment-status';
import { getTenantSalesSummary, type TenantSalesSummaryRead } from '../_queries/sales-summary';

const CARD_CLASS =
  'rounded-2xl border border-[#dfe3d7] bg-white p-5 text-[#17231f] shadow-xs dark:border-[#24342d] dark:bg-[#16221e] dark:text-[#f2f5f1]';

function formatDay(value: string) {
  // Billing's dates are UTC calendar days; format them in UTC so the label never shifts a day.
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function CardHeader({ period }: { period?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-xs font-bold uppercase tracking-wider text-[#4c5b47] dark:text-[#b4c4bc]">
        Penjualan Kelas
      </h2>
      <span className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">{period ?? '30 hari terakhir'}</span>
    </div>
  );
}

function Notice({ tone, title, description }: { tone: 'muted' | 'warning' | 'error'; title: string; description: string }) {
  const color =
    tone === 'error'
      ? 'text-red-700 dark:text-red-300'
      : tone === 'warning'
        ? 'text-amber-800 dark:text-amber-300'
        : 'text-[#17231f] dark:text-[#f2f5f1]';
  return (
    <div className="mt-3" role={tone === 'error' ? 'alert' : 'status'}>
      <p className={`text-sm font-semibold ${color}`}>{title}</p>
      <p className="mt-1 text-xs text-[#4c5b47] dark:text-[#b4c4bc]">{description}</p>
    </div>
  );
}

/** Pure view of every card state, so each can be rendered and tested without a request. */
export function SalesSummaryView({ read }: { read: TenantSalesSummaryRead }) {
  if (read.state === 'forbidden') {
    return (
      <section className={CARD_CLASS} aria-label="Penjualan Kelas" data-state="forbidden">
        <CardHeader />
        <Notice
          tone="warning"
          title="Anda tidak memiliki akses ke ringkasan penjualan."
          description="Ringkasan ini memerlukan izin billing:read. Hubungi pemilik tenant jika Anda membutuhkannya."
        />
      </section>
    );
  }

  if (read.state === 'error') {
    return (
      <section className={CARD_CLASS} aria-label="Penjualan Kelas" data-state="error">
        <CardHeader />
        <Notice
          tone="error"
          title="Ringkasan penjualan belum dapat dimuat."
          description="Muat ulang halaman beberapa saat lagi. Bagian dashboard lain tetap dapat digunakan."
        />
      </section>
    );
  }

  const period = `${formatDay(read.from)} – ${formatDay(read.to)} (UTC)`;
  if (read.totals.length === 0) {
    return (
      <section className={CARD_CLASS} aria-label="Penjualan Kelas" data-state="empty">
        <CardHeader period={period} />
        <Notice tone="muted" title="Belum ada penjualan." description="Belum ada transaksi lunas pada periode ini." />
      </section>
    );
  }

  return (
    <section className={CARD_CLASS} aria-label="Penjualan Kelas" data-state="ok">
      <CardHeader period={period} />
      <dl className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {read.totals.map((total) => (
          <div key={total.currency} className="contents" data-currency={total.currency}>
            <div>
              <dt className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">Pendapatan kotor ({total.currency})</dt>
              <dd className="text-2xl font-black tracking-tight tabular-nums text-[#17231f] dark:text-[#f2f5f1]" data-field="gross">
                {formatCurrency(total.gross_amount, total.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">Pendapatan bersih ({total.currency})</dt>
              <dd className="text-2xl font-black tracking-tight tabular-nums text-[#17231f] dark:text-[#f2f5f1]" data-field="net">
                {formatCurrency(total.net_amount, total.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4c5b47] dark:text-[#b4c4bc]">Transaksi lunas ({total.currency})</dt>
              <dd className="text-2xl font-black tracking-tight tabular-nums text-[#17231f] dark:text-[#f2f5f1]" data-field="count">
                {total.transaction_count.toLocaleString('id-ID')}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

export async function SalesSummaryCard() {
  return <SalesSummaryView read={await getTenantSalesSummary()} />;
}

export function SalesSummarySkeleton() {
  return (
    <section className={`${CARD_CLASS} animate-pulse`} aria-label="Penjualan Kelas" aria-busy="true" data-state="loading">
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-[#e9eddf] dark:bg-[#24342d]" />
        <div className="h-3 w-24 rounded bg-[#f2f4ec] dark:bg-[#1c2b25]" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-8 w-32 rounded-lg bg-[#e9eddf] dark:bg-[#24342d]" />
        ))}
      </div>
      <span className="sr-only">Memuat ringkasan penjualan…</span>
    </section>
  );
}
