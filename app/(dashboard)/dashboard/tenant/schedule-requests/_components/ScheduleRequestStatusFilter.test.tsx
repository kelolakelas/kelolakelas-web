// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ScheduleRequestStatusFilter } from './ScheduleRequestStatusFilter';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  push.mockReset();
});
afterEach(cleanup);

describe('ScheduleRequestStatusFilter', () => {
  it('preserves the selected status query param on submit', () => {
    render(<ScheduleRequestStatusFilter status="pending" />);
    const select = screen.getByLabelText('Status permintaan') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'approved' } });
    fireEvent.click(screen.getByRole('button', { name: 'Terapkan' }));
    expect(push).toHaveBeenCalledWith('/dashboard/tenant/schedule-requests?status=approved');
  });
});
