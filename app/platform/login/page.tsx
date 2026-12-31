import type { Metadata } from 'next';
import { PlatformLoginForm } from './_components/PlatformLoginForm';

export const metadata: Metadata = {
  title: 'Masuk Platform - KelolaKelas',
};

export default function PlatformLoginPage() {
  return <PlatformLoginForm />;
}
