import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DevelopmentNotice } from "./_components/DevelopmentNotice";
import { FeaturesSection } from "./_components/FeaturesSection";
import { HeroSection } from "./_components/HeroSection";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://kelolakelas.id";
const PAGE_TITLE = "KelolaKelas - Manajemen Kelas & Tenant Modern";
const PAGE_DESCRIPTION =
  "KelolaKelas membantu lembaga pendidikan mengatur tenant, anggota, peran, kelas, dan jadwal dalam satu ruang kerja yang rapi.";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: APP_URL,
    siteName: "KelolaKelas",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

const SOFTWARE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "KelolaKelas",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: APP_URL,
  description: PAGE_DESCRIPTION,
  softwareVersion: "Beta",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
  featureList: [
    "Manajemen tenant dan anggota",
    "Peran dan izin yang granular",
    "Pembuatan kelas dan jadwal",
  ],
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#17231f]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5 lg:px-10">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-xl bg-[#d9f25b] text-sm font-black text-[#17231f] sm:size-9">K</span>
          <span className="text-base font-bold tracking-[-0.03em] sm:text-lg">KelolaKelas</span>
        </Link>
        <nav className="flex shrink-0 items-center gap-1 text-xs font-semibold sm:gap-2 sm:text-sm" aria-label="Navigasi utama">
          <Link href="/kelas" className="flex min-h-11 items-center whitespace-nowrap px-2 text-[#4c5b47] transition-colors hover:text-[#17231f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:px-3">
            <span className="sm:hidden">Katalog</span>
            <span className="hidden sm:inline">Katalog kelas</span>
          </Link>
          <a className="hidden min-h-11 items-center whitespace-nowrap px-3 text-[#4c5b47] transition-colors hover:text-[#17231f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:flex" href="#fitur">
            Fitur
          </a>
          <Link href="/login" className="flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full bg-[#17231f] px-3.5 text-[#f8f7f3] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f] sm:px-4">
            Akses awal <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <main>
        <HeroSection />
        <FeaturesSection />
        <DevelopmentNotice />
      </main>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-4 border-t border-[#dfe3d7] px-5 py-8 text-sm text-[#4c5b47] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <p>© 2026 KelolaKelas. Dibangun untuk pengelolaan yang lebih tenang.</p>
          <p className="font-medium text-[#52615b]">Beta terbuka terbatas</p>
        </div>
        <nav className="flex flex-wrap items-center gap-4 font-semibold" aria-label="Navigasi footer">
          <Link href="/kelas" className="transition-colors hover:text-[#17231f] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
            Katalog kelas
          </Link>
          <Link href="/login" className="transition-colors hover:text-[#17231f] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
            Masuk
          </Link>
          <Link href="/register" className="transition-colors hover:text-[#17231f] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]">
            Daftar
          </Link>
        </nav>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_SCHEMA) }} />
    </div>
  );
}
