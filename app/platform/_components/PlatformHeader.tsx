import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

export function PlatformHeader() {
  return (
    <header className="mb-6 flex items-center justify-between border-b border-[#dfe3d7] pb-4">
      <Link
        href="/platform"
        className="flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
      >
        <BrandLogo size={32} className="size-8" />
        <span className="text-base font-bold tracking-[-0.03em] text-[#17231f]">KelolaKelas</span>
        <span className="text-xs font-bold uppercase tracking-wider text-[#486022]">
          Admin Platform
        </span>
      </Link>
    </header>
  );
}
