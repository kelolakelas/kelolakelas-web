import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const queries = vi.hoisted(() => ({
  getTenantMembers: vi.fn(),
  getTenantRoles: vi.fn(),
  getTenantInvitations: vi.fn(),
}));

vi.mock('../members/_queries/queries', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../members/_queries/queries')>();
  return {
    ...actual,
    getTenantMembers: queries.getTenantMembers,
    getTenantRoles: queries.getTenantRoles,
    getTenantInvitations: queries.getTenantInvitations,
  };
});

const { OverviewMetrics } = await import('./OverviewMetrics');
const fullAccess = { permissions: ['member:read', 'role:read', 'tenant:read', 'member:invite'] };

function invitation(id: string, status: 'active' | 'expired') {
  return {
    id,
    email: `${id}@example.com`,
    role_id: 'role-1',
    expires_at: '2026-09-28T10:00:00Z',
    status,
    email_sent: true,
  };
}

function setDefaults() {
  queries.getTenantMembers.mockResolvedValue({
    members: [],
    pagination: { total_items: 3 },
  });
  queries.getTenantRoles.mockResolvedValue([{ id: 'role-1', name: 'Owner' }]);
  queries.getTenantInvitations.mockResolvedValue({ state: 'ok', invitations: [] });
}

function pendingInvitesCard(html: string) {
  return html.split('<a ').find((card) => card.includes('Undangan Tertunda')) ?? '';
}

function cardValue(card: string) {
  return card.match(/text-3xl[^>]*>([^<]*)</)?.[1];
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('OverviewMetrics', () => {
  it('links the Active Roles card to the roles page', async () => {
    setDefaults();
    const html = renderToStaticMarkup(await OverviewMetrics(fullAccess));

    const activeRolesCard = html
      .split('<a ')
      .find((card) => card.includes('Peran Aktif'));

    expect(activeRolesCard).toContain('href="/dashboard/tenant/roles"');
  });

  it('keeps the Total Members card on the members page', async () => {
    setDefaults();
    const html = renderToStaticMarkup(await OverviewMetrics(fullAccess));
    const membersCard = html.split('<a ').find((card) => card.includes('Total Anggota'));
    expect(membersCard).toContain('href="/dashboard/tenant/members"');
  });

  it('counts only active invitations as Pending Invites', async () => {
    setDefaults();
    queries.getTenantInvitations.mockResolvedValue({
      state: 'ok',
      invitations: [invitation('a', 'active'), invitation('b', 'expired'), invitation('c', 'active')],
    });
    expect(cardValue(pendingInvitesCard(renderToStaticMarkup(await OverviewMetrics(fullAccess))))).toBe('2');
  });

  it('no longer derives Pending Invites from member status', async () => {
    setDefaults();
    queries.getTenantMembers.mockResolvedValue({
      members: [{ id: 'm1', status: 'pending' }],
      pagination: { total_items: 1 },
    });
    queries.getTenantInvitations.mockResolvedValue({ state: 'ok', invitations: [] });
    expect(cardValue(pendingInvitesCard(renderToStaticMarkup(await OverviewMetrics(fullAccess))))).toBe('0');
  });

  it('shows a dash when invitations are forbidden or fail', async () => {
    setDefaults();
    queries.getTenantInvitations.mockResolvedValue({ state: 'forbidden' });
    expect(cardValue(pendingInvitesCard(renderToStaticMarkup(await OverviewMetrics(fullAccess))))).toBe('—');

    queries.getTenantInvitations.mockResolvedValue({ state: 'error' });
    expect(cardValue(pendingInvitesCard(renderToStaticMarkup(await OverviewMetrics(fullAccess))))).toBe('—');
  });

  it('renders only the three real count cards, never a hardcoded system status', async () => {
    setDefaults();
    const html = renderToStaticMarkup(await OverviewMetrics(fullAccess));

    expect(html).toContain('Total Anggota');
    expect(html).toContain('Peran Aktif');
    expect(html).toContain('Undangan Tertunda');
    expect(html).not.toContain('System Status');
    expect(html).not.toContain('Operational');
    expect(html).not.toContain('Services online');
  });
});

describe('overview metric permission gating (KEL-192)', () => {
  it('does not fetch or render administration counts for a teacher', async () => {
    setDefaults();
    expect(await OverviewMetrics({ permissions: ['session:read', 'report:read'] })).toBeNull();
    for (const query of Object.values(queries)) expect(query).not.toHaveBeenCalled();
  });

  it.each([
    ['member:read', 'Total Anggota', 'getTenantMembers'],
    ['role:read', 'Peran Aktif', 'getTenantRoles'],
  ])('reads only the metric granted by %s', async (permission, title, reader) => {
    setDefaults();
    const html = renderToStaticMarkup(await OverviewMetrics({ permissions: [permission] }));
    expect(html).toContain(title);
    for (const name of ['Total Anggota', 'Peran Aktif', 'Undangan Tertunda']) {
      if (name !== title) expect(html).not.toContain(name);
    }
    for (const [name, query] of Object.entries(queries)) {
      if (name === reader) expect(query).toHaveBeenCalledOnce();
      else expect(query).not.toHaveBeenCalled();
    }
  });

  it('hides invitation metrics without read access to their destination', async () => {
    setDefaults();
    expect(await OverviewMetrics({ permissions: ['member:invite'] })).toBeNull();
    expect(queries.getTenantInvitations).not.toHaveBeenCalled();
  });
});
