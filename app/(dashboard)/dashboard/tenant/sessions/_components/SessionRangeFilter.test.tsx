// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SessionRangeFilter } from './SessionRangeFilter';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  push.mockReset();
});
afterEach(cleanup);

describe('SessionRangeFilter', () => {
  it('preserves range and optional class_id query params on submit', () => {
    render(
      <SessionRangeFilter
        range="today"
        classId=""
        classOptions={[{ id: 'class-1', name: 'Matematika' }]}
      />
    );
    fireEvent.change(screen.getByLabelText('Rentang sesi'), { target: { value: 'week' } });
    fireEvent.change(screen.getByLabelText('Kelas'), { target: { value: 'class-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Terapkan' }));
    expect(push).toHaveBeenCalledWith('/dashboard/tenant/sessions?range=week&class_id=class-1');
  });

  it('clears query params when reset is clicked', () => {
    render(<SessionRangeFilter range="week" classId="" classOptions={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Atur ulang' }));
    expect(push).toHaveBeenCalledWith('/dashboard/tenant/sessions');
  });
});
