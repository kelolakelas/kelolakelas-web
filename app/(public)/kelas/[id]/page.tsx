import type { Metadata } from 'next';
import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { CalendarDays, CircleAlert, MapPin, RotateCcw } from 'lucide-react';
import { descriptionText, formatPrice, getCatalogClass, scheduleDetailLabel, scheduleOptions } from '@/lib/catalog';
import { getClassReviews } from './_queries/review-queries';
import { ClassReviewSection, ClassReviewUnavailable } from './_components/ClassReviewSection';
import { getSessionIdentityFromToken } from '@/lib/auth-session';
import { getStudents } from '@/app/(dashboard)/dashboard/parent/students/_queries/queries';
import { getEnrollmentHistory } from '@/app/(dashboard)/dashboard/parent/enrollments/_queries/queries';
import { getScheduleRequests } from './_queries/queries';
import type { Student } from '@/lib/students';
import type { EnrollmentLinkCandidate, ScheduleRequest } from '@/lib/schedule-request';
import { PublicHeader } from '../../_components/PublicHeader';
import { EnrollmentPanel } from './_components/EnrollmentPanel';
import { classDetailMetadata } from '@/lib/site-metadata';

type Props = { params: Promise<{ id: string }> };

// getCatalogClass uses fetch, so this lookup is memoized with the page's own request for the same class.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return classDetailMetadata(id, await getCatalogClass(id));
}

export default async function ClassDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const token = (await cookies()).get(process.env.AUTH_COOKIE_NAME || 'auth_token')?.value;
  const session = getSessionIdentityFromToken(token);
  const headerSession = session ? { isParent: Boolean(session.isParent) } : null;
  const query = searchParams ? await searchParams : {};
  const rawReviewPage = typeof query.ulasan_page === 'string' ? query.ulasan_page : '1';
  const reviewPage = /^\d+$/.test(rawReviewPage) && Number(rawReviewPage) >= 1 ? Number(rawReviewPage) : 1;

  const [result, reviewResult, parentData] = await Promise.all([
    getCatalogClass(id, { revalidateSeconds: 60, forwardClientIp: false }),
    getClassReviews(id, reviewPage),
    session?.isParent
      ? Promise.all([getStudents(), getScheduleRequests(), getEnrollmentHistory()])
      : Promise.resolve(null),
  ]);

  if (result.error === 'not_found') {
    return (
      <div className="min-h-screen bg-[#f8f7f3] text-[#17231f] [color-scheme:light]">
        <PublicHeader session={headerSession} />
        <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
          <section className="rounded-[2rem] border border-[#dfe3d7] bg-white p-8 text-center shadow-sm sm:p-12">
            <h1 className="text-3xl font-black tracking-[-0.03em]">Kelas tidak ditemukan</h1>
            <p className="mt-3 text-[#52615b]">Kelas mungkin sudah tidak dipublikasikan.</p>
            <Link
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#17231f] px-6 font-bold text-[#f8f7f3] hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
              href="/kelas"
            >
              Kembali ke katalog
            </Link>
          </section>
        </main>
      </div>
    );
  }

  if (result.error || !result.data) {
    return (
      <div className="min-h-screen bg-[#f8f7f3] text-[#17231f] [color-scheme:light]">
        <PublicHeader session={headerSession} />
        <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
          <section role="alert" className="rounded-[2rem] border border-[#f2c6c3] bg-white p-8 text-center shadow-sm sm:p-12">
            <CircleAlert className="mx-auto text-[#b42318]" size={32} aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-black tracking-[-0.03em]">Detail belum dapat dimuat</h1>
            <p className="mt-3 text-[#52615b]">Terjadi masalah saat menghubungi katalog.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={`/kelas/${encodeURIComponent(id)}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#17231f] px-6 font-bold text-[#f8f7f3] hover:bg-[#24352f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Coba lagi
              </a>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#c8d0c5] px-6 font-bold text-[#17231f] hover:bg-[#eef3dd]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17231f]"
                href="/kelas"
              >
                Kembali ke katalog
              </Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const item = result.data;
  const typeLabel = item.type === 'group' ? 'Grup' : item.type === 'private' ? 'Privat' : item.type;
  const scheduleChoices = scheduleOptions(item.schedules);
  const description = descriptionText(item.description);

  let students: Student[] = [];
  let studentError: string | undefined;
  let scheduleRequests: ScheduleRequest[] = [];
  let enrollments: EnrollmentLinkCandidate[] = [];
  if (parentData) {
    const [studentResult, requestResult, historyResult] = parentData;
    if (studentResult.error) studentError = studentResult.message;
    else students = studentResult.data.items;
    if (requestResult.error === null) scheduleRequests = requestResult.data.requests.filter((request) => request.class_id === id);
    if (historyResult.error === null) enrollments = historyResult.data.enrollments as unknown as EnrollmentLinkCandidate[];
  }

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#17231f]">
      <PublicHeader session={headerSession} />
      <main className="px-5 pb-16 pt-4 sm:px-8">
        <article className="mx-auto max-w-5xl">
          <Link
            className="inline-flex min-h-10 items-center font-bold text-[#486022] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]"
            href="/kelas"
          >
            ← Semua kelas
          </Link>
          <div className="mt-5 rounded-[2rem] border border-[#dfe3d7] bg-white p-6 shadow-sm sm:p-10">
            <p className="font-bold text-[#486022]">{item.category_name} · {typeLabel}</p>
            <h1 className="mt-3 text-4xl font-black tracking-[-.04em] sm:text-5xl">{item.name}</h1>
            <p className="mt-4 text-lg font-semibold text-[#52615b]">
              <Link className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#486022]" href={`/tenant/${encodeURIComponent(item.tenant_id)}`}>
                {item.tenant_name}
              </Link>
            </p>
            {item.tenant_address && (
              <p className="mt-2 flex gap-2 text-[#4c5b47]">
                <MapPin className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
                {item.tenant_address}
              </p>
            )}
            {description && <p className="mt-7 max-w-3xl leading-7 text-[#52615b]">{description}</p>}
            <p className="mt-8 text-3xl font-black tabular-nums">{formatPrice(item.price)}</p>
            <div className="mt-10 border-t border-[#e5e8df] pt-7">
              <h2 className="text-xl font-black">Jadwal</h2>
              {scheduleChoices.length ? (
                <ul className="mt-3 space-y-2">
                  {scheduleChoices.map(schedule => (
                    <li className="flex gap-2 text-[#52615b]" key={schedule.id}>
                      <CalendarDays className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
                      <span>{scheduleDetailLabel(schedule)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[#52615b]">Jadwal belum tersedia secara lengkap. Hubungi penyelenggara untuk konfirmasi.</p>
              )}
            </div>
            <p className="mt-9 rounded-2xl bg-[#eef3dd] p-4 font-medium text-[#17231f]">
              {item.is_enrollable ? 'Kelas ini menerima pendaftaran.' : 'Kelas ini saat ini belum menerima pendaftaran.'}
            </p>
            {reviewResult.error || !reviewResult.data ? (
              <ClassReviewUnavailable />
            ) : (
              <ClassReviewSection
                classId={id}
                average={item.rating_average ?? null}
                count={item.rating_count ?? reviewResult.data.pagination.total_items}
                reviews={reviewResult.data.items}
                page={reviewResult.data.pagination.page || reviewPage}
                totalPages={reviewResult.data.pagination.total_pages}
              />
            )}
            <EnrollmentPanel
              key={`${session?.userId ?? 'guest'}:${id}`}
              parentId={session?.userId}
              classId={id}
              classType={item.type}
              privateSlotLimit={item.private_slot_limit}
              isParent={Boolean(session?.isParent)}
              students={students}
              schedules={scheduleChoices}
              idempotencyKey={randomUUID()}
              studentError={studentError}
              scheduleRequests={scheduleRequests}
              enrollments={enrollments}
            />
          </div>
        </article>
      </main>
    </div>
  );
}
