import Link from 'next/link';
import { CalendarDays, MapPin } from 'lucide-react';
import { formatPrice, scheduleLabels, type CatalogItem } from '@/lib/catalog';
import { formatRatingAverage } from '@/lib/reviews';

export function CatalogCard({ item }: { item: CatalogItem }) {
  const schedules = scheduleLabels(item.schedules);
  // KEL-160: the class list never selects the aggregate, so the badge renders
  // only when a finite average is present; otherwise the card is unchanged.
  const average = item.rating_average;
  const typeLabel = item.type === 'group' ? 'Grup' : item.type === 'private' ? 'Privat' : item.type;
  const typeTone = item.type === 'private' ? 'bg-[#fff3ca] text-[#76520b]' : 'bg-[#eef3dd] text-[#3a5018]';
  return <article className="rounded-3xl border border-[#dfe3d7] bg-white p-6 text-[#17231f] shadow-sm transition-transform hover:-translate-y-1">
    <div className="flex items-start justify-between gap-3"><p className="text-sm font-bold text-[#486022]">{item.category_name}</p><span className={`rounded-full px-3 py-1 text-xs font-bold ${typeTone}`}>{typeLabel}</span></div>
    <h2 className="mt-4 text-2xl font-black tracking-[-0.03em]"><Link className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]" href={`/kelas/${item.id}`}>{item.name}</Link></h2>
    <p className="mt-2 font-semibold text-[#52615b]"><Link className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]" href={`/tenant/${encodeURIComponent(item.tenant_id)}`}>{item.tenant_name}</Link></p>
    {typeof average === 'number' && Number.isFinite(average) && <p className="mt-2 text-sm font-bold text-[#17231f]" aria-label={`Rating rata-rata ${formatRatingAverage(average)} dari 5`}><span aria-hidden="true" className="text-[#a16207]">★</span> {formatRatingAverage(average)}</p>}
    {item.tenant_address && <p className="mt-3 flex gap-2 text-sm text-[#4c5b47]"><MapPin className="mt-0.5 shrink-0" size={16} aria-hidden="true" />{item.tenant_address}</p>}
    <div className="mt-4 min-h-12 text-sm text-[#52615b]">{schedules.length ? <p className="flex gap-2"><CalendarDays className="mt-0.5 shrink-0" size={16} aria-hidden="true" />{schedules.slice(0, 2).join(' · ')}</p> : <p>Jadwal akan dikonfirmasi penyelenggara.</p>}</div>
    <div className="mt-6 flex items-center justify-between border-t border-[#eef0e9] pt-4"><strong className="text-lg tabular-nums">{formatPrice(item.price)}</strong><Link className="rounded-full bg-[#17231f] px-4 py-2 text-sm font-bold text-[#f8f7f3] transition-colors hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]" href={`/kelas/${item.id}`}>{item.is_enrollable ? 'Lihat kelas' : 'Lihat detail'}</Link></div>
  </article>;
}
