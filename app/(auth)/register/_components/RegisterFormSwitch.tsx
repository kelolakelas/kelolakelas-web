'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ParentRegisterForm } from './ParentRegisterForm';
import { TenantRegisterForm } from './TenantRegisterForm';

export function RegisterFormSwitch() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const type = searchParams.get('type');
  const isTenant = type === 'tenant';

  const handleToggle = (selectedType: 'parent' | 'tenant') => {
    const params = new URLSearchParams(searchParams.toString());
    if (selectedType === 'tenant') {
      params.set('type', 'tenant');
    } else {
      params.delete('type');
    }
    const queryString = params.toString();
    router.push(`/register${queryString ? `?${queryString}` : ''}`);
  };

  return (
    <div className="w-full space-y-5">
      <div
        role="group"
        aria-label="Jenis pendaftaran"
        className="flex w-full rounded-full border border-[#dfe3d7] bg-[#e9eddf] p-1"
      >
        <button
          type="button"
          onClick={() => handleToggle('parent')}
          aria-pressed={!isTenant}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] ${
            !isTenant
              ? 'bg-white text-[#17231f] shadow-xs'
              : 'text-[#4c5b47] hover:text-[#17231f]'
          }`}
        >
          Orang Tua
        </button>
        <button
          type="button"
          onClick={() => handleToggle('tenant')}
          aria-pressed={isTenant}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] ${
            isTenant
              ? 'bg-white text-[#17231f] shadow-xs'
              : 'text-[#4c5b47] hover:text-[#17231f]'
          }`}
        >
          Lembaga
        </button>
      </div>

      {isTenant ? <TenantRegisterForm /> : <ParentRegisterForm />}
      <p className="text-center text-sm text-[#52615b]">
        Sudah punya akun?{' '}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center font-bold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
