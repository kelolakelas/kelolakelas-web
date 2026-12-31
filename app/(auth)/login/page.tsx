import type { Metadata } from 'next';
import { AuthShell } from '../_components/AuthShell';
import { LoginForm } from './_components/LoginForm';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  title: 'Masuk - KelolaKelas',
  description: 'Masuk untuk mengakses akun KelolaKelas dan mengelola kelas Anda.',
  alternates: {
    canonical: `${appUrl}/login`,
  },
  openGraph: {
    title: 'Masuk - KelolaKelas',
    description: 'Masuk untuk mengakses akun KelolaKelas dan mengelola kelas Anda.',
    url: `${appUrl}/login`,
    siteName: 'KelolaKelas',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

type LoginPageProps = {
  searchParams: Promise<{
    registered?: string;
    reset?: string;
    redirectTo?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <AuthShell maxWidth="md">
      <LoginForm
        registered={params.registered === '1'}
        reset={params.reset === '1'}
        redirectTo={params.redirectTo}
      />
    </AuthShell>
  );
}
