import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { FactorChallengeForm } from './_components/FactorChallengeForm';

export const metadata: Metadata = {
  title: 'Verifikasi Platform - KelolaKelas',
};

export default async function FactorPage() {
  const pending = (await cookies()).get('platform_pending')?.value;
  if (!pending) redirect('/platform/login');
  return <FactorChallengeForm />;
}
