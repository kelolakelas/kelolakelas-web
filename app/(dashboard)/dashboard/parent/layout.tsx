import { ChatUnreadProvider } from '@/components/chat/ChatUnreadProvider';
import { LogoutButton } from '@/app/(auth)/logout/_components/LogoutButton';
import { readChatUnreadScope } from '@/lib/chat-unread-scope';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ParentNavLinks } from './_components/ParentNav';

/**
 * Shared parent dashboard shell (KEL-141): semantic `<header>` with solid
 * light surface (safe under dark mode), lime brand mark, mobile top-right
 * logout control, and the four-area nav.
 */
export default async function ParentLayout({ children }: { children: ReactNode }) {
  const scope = await readChatUnreadScope();
  return (
    <ChatUnreadProvider scope={scope}>
      <header className="border-b border-[#dfe3d7] bg-white text-[#17231f]">
        <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/kelas"
              className="flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
            >
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-xl bg-[#d9f25b] text-sm font-black text-[#17231f] sm:size-9"
              >
                K
              </span>
              <span className="text-base font-black tracking-[-0.03em] text-[#17231f] sm:text-lg">
                KelolaKelas{' '}
                <span className="text-xs font-bold uppercase tracking-wider text-[#486022]">
                  Orang Tua
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="hidden md:block">
                <ParentNavLinks variant="desktop" />
              </div>
              <LogoutButton className="min-h-10 whitespace-nowrap rounded-full border border-[#c8d0c5] bg-white px-4 text-xs font-bold text-[#17231f] transition-colors hover:bg-[#eef4e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:min-h-11 sm:text-sm" />
            </div>
          </div>
          <div className="md:hidden">
            <ParentNavLinks variant="mobile" />
          </div>
        </div>
      </header>
      {children}
    </ChatUnreadProvider>
  );
}
