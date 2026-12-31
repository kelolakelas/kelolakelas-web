/** null means unavailable/loading, distinct from confirmed zero. */
export function NavigationBadge({ count, label = 'pesan belum dibaca' }: { count: number | null; label?: string }) {
  if (count === 0) return null;
  const text = count === null ? '…' : count >= 100 ? '99+' : String(count);
  const description = count === null ? `Jumlah ${label} belum tersedia` : `${count >= 100 ? '100 atau lebih' : count} ${label}`;
  const tone =
    count === null
      ? 'bg-[#e5e9dc] text-[#4c5b47] dark:bg-[#24342d] dark:text-[#9fb0a7]'
      : 'bg-red-600 text-white';
  return (
    <span role="status" className={`ml-auto inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold leading-4 ${tone}`} aria-label={description} title={description}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}
