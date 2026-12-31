// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EnrollmentStatusFilter } from './EnrollmentStatusFilter';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  push.mockReset();
});
afterEach(cleanup);

describe('EnrollmentStatusFilter', () => {
  it('preserves the selected enrollment status query param on submit', () => {
    render(<EnrollmentStatusFilter status="" />);
    fireEvent.change(screen.getByLabelText('Status enrollment'), { target: { value: 'pending' } });
    fireEvent.click(screen.getByRole('button', { name: 'Terapkan' }));
    expect(push).toHaveBeenCalledWith('/dashboard/tenant/enrollments?status=pending');
  });

  it('clears query params when reset is clicked', () => {
    render(<EnrollmentStatusFilter status="pending" />);
    fireEvent.click(screen.getByRole('button', { name: 'Atur ulang' }));
    expect(push).toHaveBeenCalledWith('/dashboard/tenant/enrollments');
  });
});
