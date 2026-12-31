import { ChatUnreadProvider } from '@/components/chat/ChatUnreadProvider';
import { LogoutButton } from '@/app/(auth)/logout/_components/LogoutButton';
import { readChatUnreadScope } from '@/lib/chat-unread-scope';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ParentNavLinks } from './_components/ParentNav';

/**
 * Shared parent dashboard shell (KEL-141): brand header plus the four-area
 * nav on desktop and mobile. Child pages keep their own `<main>` landmark;
 * this layout renders a plain wrapper so landmarks are never nested.
 */
export default async function ParentLayout({ children }: { children: ReactNode }) {
  const scope = await readChatUnreadScope();
  return (
    <ChatUnreadProvider scope={scope}>
      <div className="border-b border-[#dfe3d7] bg-white/80">
        <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/kelas" className="text-lg font-black tracking-tight text-[#17231f]">
              KelolaKelas <span className="font-bold text-[#617c35]">Parent</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <ParentNavLinks />
              <LogoutButton className="min-h-11 rounded-xl border border-[#dfe3d7] bg-white px-4 text-sm font-bold text-[#617c35] hover:bg-[#eef4e8]" />
            </div>
          </div>
        </div>
      </div>
      {children}
    </ChatUnreadProvider>
  );
}
