import Link from 'next/link';
import { LogoutButton } from '@/app/(auth)/logout/_components/LogoutButton';

export type PublicHeaderSession = { isParent: boolean } | null;

export function PublicHeader({
  session,
  compactParentLinks = false,
}: {
  session: PublicHeaderSession;
  compactParentLinks?: boolean;
}) {
  const isSignedInParent = Boolean(session?.isParent);
  const isSignedInStaff = Boolean(session && !session.isParent);

  return (
    <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5 lg:px-10">
      <Link
        href="/"
        className="flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
      >
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-xl bg-[#d9f25b] text-sm font-black text-[#17231f] sm:size-9"
        >
          K
        </span>
        <span className="text-base font-bold tracking-[-0.03em] text-[#17231f] sm:text-lg">
          KelolaKelas
        </span>
      </Link>

      <nav className="flex flex-wrap items-center gap-1 text-xs font-semibold sm:gap-2 sm:text-sm" aria-label="Navigasi katalog">
        {isSignedInParent && (
          <>
            <Link
              className="flex min-h-10 items-center whitespace-nowrap rounded-full px-2.5 text-[#486022] transition-colors hover:bg-[#eef4e8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] sm:min-h-11 sm:px-3"
              href="/dashboard/parent/enrollments"
            >
              Kelas saya
            </Link>
            <Link
              className="flex min-h-10 items-center whitespace-nowrap rounded-full px-2.5 text-[#486022] transition-colors hover:bg-[#eef4e8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] sm:min-h-11 sm:px-3"
              href="/dashboard/parent/students"
            >
              Anak
            </Link>
            {!compactParentLinks && (
              <>
                <Link
                  className="flex min-h-10 items-center whitespace-nowrap rounded-full px-2.5 text-[#486022] transition-colors hover:bg-[#eef4e8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] sm:min-h-11 sm:px-3"
                  href="/dashboard/parent/progress"
                >
                  <span className="sm:hidden">Progres</span>
                  <span className="hidden sm:inline">Jadwal &amp; Progres</span>
                </Link>
                <Link
                  className="flex min-h-10 items-center whitespace-nowrap rounded-full px-2.5 text-[#486022] transition-colors hover:bg-[#eef4e8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] sm:min-h-11 sm:px-3"
                  href="/dashboard/parent/chat"
                >
                  Chat
                </Link>
              </>
            )}
            <LogoutButton className="min-h-10 whitespace-nowrap rounded-full border border-[#c8d0c5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#17231f] transition-colors hover:bg-[#eef4e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:min-h-11 sm:px-4 sm:py-2 sm:text-sm" />
          </>
        )}
        {isSignedInStaff && (
          <>
            <Link
              className="flex min-h-10 items-center whitespace-nowrap rounded-full px-3 text-[#486022] transition-colors hover:bg-[#eef4e8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022] sm:min-h-11"
              href="/dashboard/tenant"
            >
              Dashboard
            </Link>
            <LogoutButton className="min-h-10 whitespace-nowrap rounded-full border border-[#c8d0c5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#17231f] transition-colors hover:bg-[#eef4e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:min-h-11 sm:px-4 sm:py-2 sm:text-sm" />
          </>
        )}
        {!session && (
          <>
            <Link
              href="/login"
              className="flex min-h-10 items-center whitespace-nowrap rounded-full px-3 text-[#4c5b47] transition-colors hover:text-[#17231f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:min-h-11 sm:px-4"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="flex min-h-10 items-center whitespace-nowrap rounded-full bg-[#17231f] px-3.5 text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:min-h-11 sm:px-4"
            >
              Daftar
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
