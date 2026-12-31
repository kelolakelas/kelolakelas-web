'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DeleteStudentButton } from './DeleteStudentButton';
import { StudentForm } from './StudentForm';
import { studentLastName, type Student, type StudentListData } from '@/lib/students';

function StudentCard({ student, onEdit }: { student: Student; onEdit: (student: Student) => void }) {
  const lastName = studentLastName(student);
  return (
    <article className="rounded-3xl border border-[#dfe3d7] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">{student.first_name}{lastName ? ` ${lastName}` : ''}</h2>
          <p className="mt-1 text-sm text-[#4c5b47]">{student.nickname ? `Panggilan: ${student.nickname}` : 'Nama panggilan belum diisi'}</p>
        </div>
        <span className="rounded-full bg-[#eef4e8] px-3 py-1 text-xs font-bold text-[#3a5018]">Anak</span>
      </div>
      <dl className="mt-5 grid gap-3 border-t border-[#edf0e9] pt-4 text-sm sm:grid-cols-2">
        <div><dt className="text-[#4c5b47]">Tanggal lahir</dt><dd className="font-semibold">{student.date_of_birth?.slice(0, 10) || 'Belum diisi'}</dd></div>
        <div><dt className="text-[#4c5b47]">Jenis kelamin</dt><dd className="font-semibold">{student.gender === 'female' ? 'Perempuan' : student.gender === 'male' ? 'Laki-laki' : 'Belum diisi'}</dd></div>
      </dl>
      <div className="mt-5 flex items-start justify-between gap-4 border-t border-[#edf0e9] pt-4">
        <button type="button" onClick={() => onEdit(student)} className="text-sm font-bold text-[#486022] hover:underline">Edit profil</button>
        <DeleteStudentButton studentId={student.id} />
      </div>
    </article>
  );
}

export function StudentsManager({ data }: { data: StudentListData }) {
  const [form, setForm] = useState<'create' | Student | null>(null);
  const hasStudents = data.items.length > 0;

  return (
    <>
      <header className="flex flex-col gap-5 border-b border-[#dfe3d7] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[.16em] text-[#486022]">Profil orang tua</p>
          <h1 className="mt-2 text-4xl font-black tracking-[-.04em]">Profil Anak</h1>
          <p className="mt-3 max-w-2xl text-[#52615b]">Simpan profil anak yang akan digunakan saat mendaftar kelas. Data ini hanya menampilkan profil milik akun Anda.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/kelas" className="inline-flex min-h-11 items-center rounded-full border border-[#c8d0c5] bg-white px-5 text-sm font-bold text-[#17231f] hover:bg-[#eef4e8]">Cari kelas</Link>
          <button type="button" onClick={() => setForm('create')} className="min-h-11 rounded-full bg-[#17231f] px-5 text-sm font-bold text-[#f8f7f3] hover:bg-[#24352f]">+ Tambah anak</button>
        </div>
      </header>

      {form && <section className="mt-7" aria-label={form === 'create' ? 'Form tambah student' : 'Form edit student'}><StudentForm student={form === 'create' ? undefined : form} onCancel={() => setForm(null)} /></section>}

      {hasStudents ? (
        <section className="mt-8 grid gap-5 md:grid-cols-2" aria-label="Daftar student">
          {data.items.map((student) => <StudentCard key={student.id} student={student} onEdit={setForm} />)}
        </section>
      ) : (
        <section className="mt-8 rounded-3xl border border-dashed border-[#c8d0c5] bg-white p-10 text-center">
          <h2 className="text-2xl font-black">Belum ada profil anak.</h2>
          <p className="mx-auto mt-2 max-w-md text-[#52615b]">Tambahkan profil anak pertama agar dapat dipilih saat mendaftar kelas.</p>
          <button type="button" onClick={() => setForm('create')} className="mt-5 min-h-11 rounded-xl bg-[#486022] px-5 font-bold text-white hover:bg-[#3a4e1b]">Buat profil pertama</button>
        </section>
      )}
    </>
  );
}
