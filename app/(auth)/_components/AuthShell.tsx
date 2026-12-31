import Link from 'next/link';
import type { ReactNode } from 'react';

type AuthShellProps = {
  children: ReactNode;
  maxWidth?: 'md' | 'xl';
  showCatalogLink?: boolean;
};

export function AuthShell({ children, maxWidth = 'md', showCatalogLink = true }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f3] text-[#17231f]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
        >
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-xl bg-[#d9f25b] text-sm font-black text-[#17231f]"
          >
            K
          </span>
          <span className="text-lg font-bold tracking-[-0.03em]">KelolaKelas</span>
        </Link>
        {showCatalogLink && (
          <Link
            href="/kelas"
            className="flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-[#4c5b47] transition-colors hover:text-[#17231f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
          >
            Katalog kelas
          </Link>
        )}
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6 sm:py-10">
        <div className={maxWidth === 'xl' ? 'w-full max-w-xl' : 'w-full max-w-md'}>
          {children}
        </div>
      </main>
    </div>
  );
}
