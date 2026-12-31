export type NavGroup = 'Utama' | 'Akademik' | 'Operasional & Keuangan' | 'Tim & Pengaturan';

export interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly description?: string;
  readonly group?: NavGroup;
}

/**
 * The single source of truth for which permission a tenant navigation item needs
 * (KEL-136). The backend stays the access authority; this map only decides what
 * the dashboard offers. `null` marks an item every member of a tenant sees
 * (Ringkasan), so a caller cannot turn it off by passing an empty list.
 *
 * Permission names come from the identity seeder
 * (`seeders/000001_default_permissions_and_roles.sql`); do not invent new ones.
 */
export const NAV_ITEM_PERMISSIONS: Readonly<Record<string, string | null>> = {
  '/dashboard/tenant': null,
  '/dashboard/tenant/classes': 'class:read',
  '/dashboard/tenant/sessions': 'schedule:read',
  '/dashboard/tenant/reports': 'report:read',
  '/dashboard/tenant/enrollments': 'enrollment:read',
  '/dashboard/tenant/schedule-requests': 'enrollment:read',
  '/dashboard/tenant/vouchers': 'voucher:read',
  '/dashboard/tenant/transactions': 'billing:read',
  '/dashboard/tenant/finance': 'billing:read',
  '/dashboard/tenant/chat': 'chat:manage',
  '/dashboard/tenant/members': 'member:read',
  '/dashboard/tenant/roles': 'role:read',
  '/dashboard/tenant/settings': 'tenant:read',
};

export const TENANT_NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Ringkasan',
    href: '/dashboard/tenant',
    description: 'Metrik dashboard dan akses cepat',
    group: 'Utama',
  },
  {
    label: 'Kelas',
    href: '/dashboard/tenant/classes',
    description: 'Kelola kategori, kelas, dan jadwal',
    group: 'Akademik',
  },
  {
    label: 'Sesi Saya',
    href: '/dashboard/tenant/sessions',
    description: 'Lihat sesi mengajar Anda dan catat kehadiran',
    group: 'Akademik',
  },
  {
    label: 'Laporan',
    href: '/dashboard/tenant/reports',
    description: 'Tulis dan kelola laporan evaluasi siswa',
    group: 'Akademik',
  },
  {
    label: 'Pendaftaran',
    href: '/dashboard/tenant/enrollments',
    description: 'Pantau pendaftaran siswa dan status pembayaran',
    group: 'Operasional & Keuangan',
  },
  {
    label: 'Permintaan Jadwal',
    href: '/dashboard/tenant/schedule-requests',
    description: 'Tinjau usulan jadwal kelas privat dari orang tua',
    group: 'Operasional & Keuangan',
  },
  {
    label: 'Voucher',
    href: '/dashboard/tenant/vouchers',
    description: 'Kelola diskon dan penggunaan voucher',
    group: 'Operasional & Keuangan',
  },
  {
    label: 'Transaksi',
    href: '/dashboard/tenant/transactions',
    description: 'Filter transaksi dan unduh CSV',
    group: 'Operasional & Keuangan',
  },
  {
    label: 'Keuangan',
    href: '/dashboard/tenant/finance',
    description: 'Saldo, mutasi, rekening, dan penarikan',
    group: 'Operasional & Keuangan',
  },
  {
    label: 'Chat',
    href: '/dashboard/tenant/chat',
    description: 'Baca dan balas percakapan',
    group: 'Tim & Pengaturan',
  },
  {
    label: 'Anggota',
    href: '/dashboard/tenant/members',
    description: 'Kelola anggota tim lembaga',
    group: 'Tim & Pengaturan',
  },
  {
    label: 'Peran & Izin',
    href: '/dashboard/tenant/roles',
    description: 'Atur peran kustom dan kebijakan akses',
    group: 'Tim & Pengaturan',
  },
  {
    label: 'Pengaturan',
    href: '/dashboard/tenant/settings',
    description: 'Profil dan lokasi lembaga',
    group: 'Tim & Pengaturan',
  },
] as const;
