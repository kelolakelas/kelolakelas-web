'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Category, ClassEntity, ClassSchedule } from '../_lib/schema';
import { isClassPublished } from '@/lib/class-publication';
import { CategoryControl } from './CategoryControl';
import { AssignTeacherForm } from './AssignTeacherForm';
import { ClassCreationWizard } from './ClassCreationWizard';
import { ClassEditModal } from './ClassEditModal';
import { DeleteClassButton } from './DeleteClassButton';
import {
  ClassPublicationButton,
  ClassStatusBadges,
} from './ClassPublicationControl';

interface ClassListTableProps {
  categories: Category[];
  classes: ClassEntity[];
  schedules: ClassSchedule[];
  classPermissions?: readonly string[];
  canUpdateCategory?: boolean;
  canDeleteCategory?: boolean;
}

const DAY_NAMES: Record<number, string> = {
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
  7: 'Sun',
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * The schedule cards of the schedules tab.
 *
 * Extracted from `ClassListTable` so the tab's rendered output is directly
 * assertable: the table keeps the tab behind a click handler, which static
 * markup rendering cannot reach, while this component is a pure function of
 * its props.
 */
export function SchedulesGrid({ schedules }: { schedules: ClassSchedule[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
      {schedules.map((sched) => (
        <div
          key={sched.id}
          className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xs space-y-2"
        >
          <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 break-words line-clamp-2">
            {sched.class?.name || 'Kelas'}
          </h4>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
              {DAY_NAMES[sched.day_of_week] || `Day ${sched.day_of_week}`}
            </span>
            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
              {sched.start_time.substring(0, 5)} - {sched.end_time.substring(0, 5)}
            </span>
          </div>
          {typeof sched.capacity === 'number' && (
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              👥 {sched.capacity} {sched.capacity === 1 ? 'seat' : 'seats'}
            </p>
          )}
          {sched.enrollment_id && <AssignTeacherForm schedule={sched} />}
          {sched.location && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              📍 {sched.location}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export function ClassListTable({
  categories,
  classes,
  schedules,
  classPermissions,
  canUpdateCategory = false,
  canDeleteCategory = false,
}: ClassListTableProps) {
  const [activeTab, setActiveTab] = useState<'classes' | 'categories' | 'schedules'>('classes');
  const [searchQuery, setSearchQuery] = useState('');
  const canCreateClass = !classPermissions || classPermissions.includes('class:create');
  const canUpdateClass = !classPermissions || classPermissions.includes('class:update');

  // Filter classes based on search query
  const filteredClasses = classes.filter((cls) => {
    const q = searchQuery.toLowerCase();
    const matchName = cls.name.toLowerCase().includes(q);
    const matchCat = cls.category?.name?.toLowerCase().includes(q) || false;
    return matchName || matchCat;
  });

  const publishedCount = classes.filter((cls) => isClassPublished(cls)).length;

  return (
    <div className="space-y-4">
      {/* Controls Bar: Tabs & Search (always visible so categories/schedules remain reachable when 0 classes) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* View Switcher Tabs */}
        <div className="inline-flex flex-wrap rounded-xl border border-[#dfe3d7] bg-[#e9eddf] p-1 dark:border-[#24342d] dark:bg-[#141f1b]">
          <button
            type="button"
            onClick={() => setActiveTab('classes')}
            className={`min-h-[44px] sm:min-h-[36px] px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'classes'
                ? 'bg-white text-[#17231f] shadow-xs dark:bg-[#22352b] dark:text-[#d9f25b]'
                : 'text-[#4c5b47] hover:text-[#17231f] dark:text-[#b4c4bc] dark:hover:text-[#f2f5f1]'
            }`}
          >
            Classes ({publishedCount}/{classes.length} published)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`min-h-[44px] sm:min-h-[36px] px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'categories'
                ? 'bg-white text-[#17231f] shadow-xs dark:bg-[#22352b] dark:text-[#d9f25b]'
                : 'text-[#4c5b47] hover:text-[#17231f] dark:text-[#b4c4bc] dark:hover:text-[#f2f5f1]'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schedules')}
            className={`min-h-[44px] sm:min-h-[36px] px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'schedules'
                ? 'bg-white text-[#17231f] shadow-xs dark:bg-[#22352b] dark:text-[#d9f25b]'
                : 'text-[#4c5b47] hover:text-[#17231f] dark:text-[#b4c4bc] dark:hover:text-[#f2f5f1]'
            }`}
          >
            Schedules ({schedules.length})
          </button>
        </div>

        {/* Search Input */}
        {activeTab === 'classes' && (
          <div className="relative w-full sm:w-64">
            <label htmlFor="tenant-class-search" className="sr-only">
              Cari kelas atau kategori
            </label>
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              id="tenant-class-search"
              type="text"
              placeholder="Search classes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block min-h-[44px] w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 pl-9 pr-9 py-2 text-xs text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian kelas"
                className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200 focus-visible:outline-2 focus-visible:outline-blue-500"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tab Content 1: Classes List */}
      {activeTab === 'classes' && classes.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#c8d0c5] bg-white p-8 text-center shadow-xs sm:p-12 dark:border-[#2f433a] dark:bg-[#16221e]">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef3dd] text-[#486022] dark:bg-[#22352b] dark:text-[#d9f25b]">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-[#17231f] dark:text-[#f2f5f1]">
            Belum Ada Kelas
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#4c5b47] dark:text-[#b4c4bc]">
            Mulai dengan menambahkan kategori mata pelajaran atau membuat kelas pertama beserta jadwal mingguannya.
          </p>
          {canCreateClass && (
            <div className="mt-6">
              <ClassCreationWizard existingCategories={categories} />
            </div>
          )}
        </div>
      )}
      {activeTab === 'classes' && classes.length > 0 && (
        <>
          {/* Mobile Stacked Cards Layout (block on mobile, hidden on md) */}
          <div className="block md:hidden space-y-3">
            {filteredClasses.map((cls) => (
              <div
                key={cls.id}
                className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-bold text-gray-900 dark:text-gray-100">
                      {cls.name}
                    </h4>
                    {cls.category?.name ? (
                      <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        {cls.category.name}
                      </span>
                    ) : <span className="text-gray-400 text-xs">—</span>}
                  </div>
                  <span
                    className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      cls.type === 'group'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {cls.type}
                  </span>
                </div>

                <ClassStatusBadges record={cls} />

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block text-[11px]">
                      Price
                    </span>
                    <span className="font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(cls.price)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block text-[11px]">
                      Capacity
                    </span>
                    <span className="font-bold text-gray-900 dark:text-gray-100">
                      Per schedule
                    </span>
                  </div>
                </div>

                {cls.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 pt-1">
                    {cls.description}
                  </p>
                )}

                <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                  {canUpdateClass && <ClassPublicationButton classId={cls.id} record={cls} />}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(!classPermissions || classPermissions.some(permission=>['class:update','schedule:create','schedule:update','schedule:delete'].includes(permission))) && <ClassEditModal classRecord={cls} categories={categories} schedules={schedules} permissions={classPermissions} />}
                    {classPermissions?.includes('class:delete') && <DeleteClassButton classId={cls.id} className={cls.name} />}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Data Table Layout (hidden on mobile, table on md) */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xs">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
              <thead className="bg-gray-50 dark:bg-gray-800/60 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Class Name
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Publication
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Price
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Capacity
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-bold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredClasses.map((cls) => (
                  <tr
                    key={cls.id}
                    className="hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-gray-100">
                      {cls.name}
                    </td>
                    <td className="px-6 py-4">
                      {cls.category?.name ? (
                        <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
                          {cls.category.name}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold uppercase ${
                          cls.type === 'group'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {cls.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <ClassStatusBadges record={cls} />
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(cls.price)}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium">
                      Per schedule
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {canUpdateClass && <ClassPublicationButton classId={cls.id} record={cls} />}
                        {(!classPermissions || classPermissions.some(permission=>['class:update','schedule:create','schedule:update','schedule:delete'].includes(permission))) && <ClassEditModal classRecord={cls} categories={categories} schedules={schedules} permissions={classPermissions} />}
                        {classPermissions?.includes('class:delete') && <DeleteClassButton classId={cls.id} className={cls.name} />}
                          </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Tab Content 2: Categories List */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xs space-y-1.5"
            >
              <h4 className="text-base font-bold text-gray-900 dark:text-gray-100">
                {cat.name}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {cat.description || 'No description provided.'}
              </p>
              <CategoryControl category={cat} canUpdate={canUpdateCategory} canDelete={canDeleteCategory} />
            </div>
          ))}
        </div>
      )}

      {/* Tab Content 3: Schedules List */}
      {activeTab === 'schedules' && <SchedulesGrid schedules={schedules} />}
    </div>
  );
}
