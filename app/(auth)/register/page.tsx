import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthShell } from '../_components/AuthShell';
import { RegisterFormSwitch } from './_components/RegisterFormSwitch';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  title: 'Daftar - KelolaKelas',
  description: 'Buat akun Orang Tua atau Lembaga di KelolaKelas.',
  alternates: {
    canonical: `${appUrl}/register`,
  },
  openGraph: {
    title: 'Daftar - KelolaKelas',
    description: 'Buat akun Orang Tua atau Lembaga di KelolaKelas.',
    url: `${appUrl}/register`,
    siteName: 'KelolaKelas',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RegisterPage() {
  return (
    <AuthShell maxWidth="xl">
      <Suspense
        fallback={
          <div className="w-full rounded-3xl border border-[#dfe3d7] bg-white p-8 shadow-sm">
            <div className="animate-pulse space-y-4">
              <div className="h-11 rounded-full bg-[#e9eddf]" />
              <div className="h-64 rounded-2xl bg-[#f2f4ec]" />
            </div>
          </div>
        }
      >
        <RegisterFormSwitch />
      </Suspense>
    </AuthShell>
  );
}
