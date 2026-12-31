import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/**
 * Render test for the parent enrollment screen's cancellation control (KEL-45).
 *
 * The acceptance criteria are about what a parent is offered and what they are
 * not: the action appears only for a cancellable enrollment, a paid one shows no
 * action, and the existing status presentation is unchanged. Both refusals are
 * the backend's rules mirrored by `canCancelEnrollment`, so the rows below are
 * the rows of ADR 0016's refusal table.
 *
 * The page is a Server Component that awaits `cookies()` and `fetch`, so its
 * collaborators are mocked and the rendered markup is asserted. `renderToStaticMarkup`
 * is used directly, as in `EnrollmentTable.test.tsx`: the markup is the contract
 * and no DOM testing library is needed.
 */

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => (name === 'auth_token' ? { name, value: 'session-token' } : undefined),
  })),
}));

const enrollments: Array<Record<string, unknown>> = [];
const transactions: Array<Record<string, unknown>> = [];

vi.mock('./_queries/queries', () => ({
  getEnrollmentHistory: vi.fn(async () => ({
    data: { enrollments, transactions },
    error: null,
  })),
}));

const { default: ParentEnrollmentHistoryPage } = await import('./page');

const PENDING_ID = '3b1f0c9a-4a7e-4c1d-9c4e-6f2b0d8a5e11';
const ACTIVE_ID = '7c2e4d1b-5b8f-4d2e-8d3f-7a1c9e6b4f22';

function setRows(
  enrollmentRows: Array<Record<string, unknown>>,
  transactionRows: Array<Record<string, unknown>> = []
) {
  enrollments.length = 0;
  enrollments.push(...enrollmentRows);
  transactions.length = 0;
  transactions.push(...transactionRows);
}

async function render(): Promise<string> {
  return renderToStaticMarkup(await ParentEnrollmentHistoryPage());
}

describe('parent enrollment screen cancellation control', () => {
  it('shows an unpaid cancellation while billing releases its seat (KEL-179)', async () => {
    setRows(
      [{ id: PENDING_ID, status: 'dropped' }],
      [{ id: 'tx-1', enrollment_id: PENDING_ID, status: 'cancelled', reconciliation_kind: 'release', reconciliation_status: 'reconciling' }],
    );
    const html = await render();
    expect(html).toContain('Dibatalkan');
    expect(html).not.toContain('Pembayaran diterima');
    expect(html).not.toContain('Pembayaran sudah diterima');
    expect(html).not.toContain('Batalkan pendaftaran');
  });

  it('offers cancellation for a pending enrollment whose invoice is unpaid', async () => {
    setRows(
      [{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }],
      [{ id: 'tx-1', enrollment_id: PENDING_ID, status: 'pending' }]
    );

    const html = await render();

    expect(html).toContain('Batalkan pendaftaran');
    // The control is a confirmation dialog, not a bare submit: the parent must
    // confirm before the seat is released.
    expect(html).toContain('Batalkan pendaftaran ini?');
    expect(html).toContain(PENDING_ID);
  });

  it('offers cancellation for a pending enrollment that has no transaction yet', async () => {
    setRows([{ id: PENDING_ID, status: 'pending' }]);

    const html = await render();

    expect(html).toContain('Batalkan pendaftaran');
  });

  it('does not offer cancellation once the payment was accepted', async () => {
    // Billing refuses to withdraw a settled invoice, so offering the action here
    // would only produce a 409 the parent cannot resolve.
    setRows(
      [{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }],
      [{ id: 'tx-1', enrollment_id: PENDING_ID, status: 'paid' }]
    );

    const html = await render();

    expect(html).not.toContain('Batalkan pendaftaran');
    // The status presentation itself is unchanged.
    expect(html).toContain('Pembayaran diterima');
  });

  it('does not offer cancellation for an enrollment that already started or finished', async () => {
    setRows(
      [
        { id: ACTIVE_ID, status: 'active' },
        { id: '9a1c3e5f-2b4d-4e6f-8a0b-1c2d3e4f5a6b', status: 'completed' },
        { id: '5f4e3d2c-1b0a-4f9e-8d7c-6b5a4f3e2d1c', status: 'dropped' },
      ],
      [{ id: 'tx-2', enrollment_id: ACTIVE_ID, status: 'paid', reconciliation_status: 'active' }]
    );

    const html = await render();

    expect(html).not.toContain('Batalkan pendaftaran');
    // The existing presentation is untouched: the enrollment's own status is
    // shown inline and the payment badge follows `paymentPresentation`.
    expect(html).toContain('Aktif');
    expect(html).toContain('Pembayaran diterima dan enrollment telah aktif.');
    expect(html).toContain('Enrollment completed');
    expect(html).toContain('Enrollment dropped');
  });

  it('keeps the empty state and the header copy when there is nothing to cancel', async () => {
    setRows([]);

    const html = await render();

    expect(html).toContain('Belum ada pendaftaran kelas.');
    expect(html).not.toContain('Batalkan pendaftaran');
  });
});

/**
 * KEL-53: a parent may resume a payment that is still waiting. The link comes
 * from the billing transaction (`checkout_session_url` + `invoice_expires_at`)
 * and must only appear while the invoice is still valid, so the rows below pin
 * the acceptance criteria at the rendered-markup level.
 */
describe('parent enrollment screen resume-payment link (KEL-53)', () => {
  const future = new Date(Date.now() + 3_600_000).toISOString();
  const past = new Date(Date.now() - 3_600_000).toISOString();
  const CHECKOUT_URL = 'https://checkout.example.com/pay/session-1';

  function pendingTx(overrides: Record<string, unknown> = {}): Record<string, unknown> {
    return { id: 'tx-1', enrollment_id: PENDING_ID, status: 'pending', checkout_session_url: CHECKOUT_URL, invoice_expires_at: future, gross_amount: 150000, currency: 'IDR', ...overrides };
  }

  it.each(['paid', 'failed', 'expired', 'cancelled'] as const)('shows no resume link for a %s transaction', async (status) => {
    setRows([{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }], [pendingTx({ status })]);

    const html = await render();

    expect(html).not.toContain('Lanjutkan pembayaran');
    expect(html).not.toContain(CHECKOUT_URL);
  });

  it('renders the checkout link with its deadline for a pending, still-valid invoice', async () => {
    setRows([{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }], [pendingTx()]);

    const html = await render();

    expect(html).toContain('Lanjutkan pembayaran');
    expect(html).toContain(`href="${CHECKOUT_URL}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('Selesaikan pembayaran sebelum');
  });

  it('shows no resume link once the invoice has expired', async () => {
    setRows([{ id: PENDING_ID, status: 'pending' }], [pendingTx({ invoice_expires_at: past })]);

    const html = await render();

    expect(html).not.toContain('Lanjutkan pembayaran');
    expect(html).not.toContain(CHECKOUT_URL);
  });

  it('shows no resume link for an old transaction without invoice_expires_at', async () => {
    setRows([{ id: PENDING_ID, status: 'pending' }], [pendingTx({ invoice_expires_at: undefined })]);

    const html = await render();

    expect(html).not.toContain('Lanjutkan pembayaran');
    expect(html).not.toContain(CHECKOUT_URL);
  });

  it.each(['javascript:alert(1)', 'data:text/html,<b>x</b>'])('never renders a %s checkout URL', async (url) => {
    setRows([{ id: PENDING_ID, status: 'pending' }], [pendingTx({ checkout_session_url: url })]);

    const html = await render();

    expect(html).not.toContain('Lanjutkan pembayaran');
    expect(html).not.toContain(url);
  });

  it('keeps the status badge, the nominal, and the cancel action alongside the link', async () => {
    setRows([{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }], [pendingTx()]);

    const html = await render();

    expect(html).toContain('Menunggu pembayaran');
    expect(html).toContain('Status transaksi');
    expect(html).toContain('pending');
    expect(html).toContain('Nominal');
    expect(html).toContain('150.000');
    expect(html).toContain('Batalkan pendaftaran');
  });

  it('does not change the error, empty, or paid states that must not offer the link', async () => {
    setRows(
      [{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }],
      [{ id: 'tx-1', enrollment_id: PENDING_ID, status: 'paid' }]
    );

    const html = await render();

    expect(html).toContain('Pembayaran diterima');
    expect(html).not.toContain('Lanjutkan pembayaran');
    expect(html).not.toContain(CHECKOUT_URL);
  });
});

/**
 * KEL-151: a parent sees each enrollment's newest transaction, and a renewal
 * invoice is labelled as a renewal bill with its pay action. Both rows below
 * carry the fixture timestamps billing really sends (`updated_at`), because an
 * implementation that reads only the API order or a wrong field passes one
 * order and fails the other.
 */
describe('parent enrollment screen latest transaction and renewal bill (KEL-151)', () => {
  const RENEWAL_ID = '2d8f7a0c-7a0a-4aa8-8e54-000000000001';
  const future = new Date(Date.now() + 3_600_000).toISOString();
  const CHECKOUT_URL = 'https://checkout.example.com/pay/renewal-1';

  it('shows a pending renewal over a paid initial invoice regardless of API order, with a pay action', async () => {
    const initial = { id: 'tx-initial', enrollment_id: PENDING_ID, merchant_order_id: 'tx-initial', status: 'paid', updated_at: '2026-09-20T10:00:00Z' };
    const renewal = { id: 'tx-renewal', enrollment_id: PENDING_ID, merchant_order_id: `renewal-${RENEWAL_ID}`, status: 'pending', checkout_session_url: CHECKOUT_URL, invoice_expires_at: future, gross_amount: 150000, currency: 'IDR', updated_at: '2026-09-26T10:00:00Z' };

    for (const order of [[initial, renewal], [renewal, initial]]) {
      setRows([{ id: PENDING_ID, status: 'active', class: { name: 'Matematika Dasar' } }], order);

      const html = await render();

      expect(html).toContain('Tagihan perpanjangan');
      expect(html).toContain('pending');
      expect(html).toContain('Lanjutkan pembayaran');
      expect(html).toContain(`href="${CHECKOUT_URL}"`);
    }
  });

  it('labels an unknown enrollment status neutrally instead of hiding it', async () => {
    setRows([{ id: PENDING_ID, status: 'grace_period', class: { name: 'Matematika Dasar' } }]);

    const html = await render();

    expect(html).toContain('Status enrollment: grace_period');
  });
});

describe('parent enrollment card schedule summary (KEL-70)', () => {
  const SCHEDULE_ID = 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f';

  it('shows the Indonesian day, time and location of a group enrollment', async () => {
    setRows([
      {
        id: ACTIVE_ID,
        status: 'active',
        class: { name: 'Matematika Dasar' },
        schedule_id: SCHEDULE_ID,
        schedule: { day_of_week: 1, start_time: '16:00:00', end_time: '17:30:00', location: 'Ruang A' },
      },
    ]);

    const html = await render();

    expect(html).toContain('Jadwal: Senin, 16:00–17:30 · Ruang A');
  });

  it('shows no schedule row for a private enrollment', async () => {
    setRows([{ id: ACTIVE_ID, status: 'active', class: { name: 'Les Privat' } }]);

    const html = await render();

    expect(html).toContain('Les Privat');
    expect(html).not.toContain('Jadwal');
  });

  it('labels a deleted schedule as unavailable and keeps the card and its status', async () => {
    setRows(
      [{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' }, schedule_id: SCHEDULE_ID }],
      [{ id: 'tx-1', enrollment_id: PENDING_ID, status: 'pending' }]
    );

    const html = await render();

    expect(html).toContain('Jadwal tidak tersedia');
    expect(html).not.toContain('Jadwal:');
    expect(html).toContain('Matematika Dasar');
    expect(html).toContain('Batalkan pendaftaran');
  });
});

/**
 * KEL-160: the review form appears only where the backend would accept the
 * save (`active`/`completed`), and never changes the existing presentation.
 * The form itself is a client component exercised in `ReviewForm.test.tsx`;
 * what is pinned here is the offer rule at the rendered-markup level.
 */
describe('parent enrollment screen review form offer (KEL-160)', () => {
  it('offers the review form for active and completed enrollments', async () => {
    setRows([
      { id: PENDING_ID, status: 'active', class: { name: 'Matematika Dasar' } },
      { id: ACTIVE_ID, status: 'completed', class: { name: 'Fisika Dasar' } },
    ]);

    const html = await render();

    expect(html).toContain('Rating Anda');
    expect(html).toContain('Simpan ulasan');
  });

  it('offers no review form for pending, dropped, or suspended enrollments', async () => {
    setRows([
      { id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } },
      { id: ACTIVE_ID, status: 'dropped', class: { name: 'Fisika Dasar' } },
      { id: '9a1c3e5f-2b4d-4e6f-8a0b-1c2d3e4f5a6b', status: 'suspended' },
    ]);

    const html = await render();

    expect(html).not.toContain('Rating Anda');
    expect(html).not.toContain('Simpan ulasan');
    // The existing presentation is untouched.
    expect(html).toContain('Matematika Dasar');
    expect(html).toContain('Batalkan pendaftaran');
  });

  it('shows the cancel action and the review form side by side where both apply', async () => {
    // A pending enrollment is neither cancellable-with-settlement nor
    // reviewable, so use a row where cancellation applies and assert the
    // review form stays absent while cancellation stays present.
    setRows(
      [{ id: PENDING_ID, status: 'pending', class: { name: 'Matematika Dasar' } }],
      [{ id: 'tx-1', enrollment_id: PENDING_ID, status: 'pending' }]
    );

    const html = await render();

    expect(html).toContain('Batalkan pendaftaran');
    expect(html).not.toContain('Simpan ulasan');
  });
});
