export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#17231f]">
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <p className="animate-pulse text-sm font-bold uppercase tracking-[.16em] text-[#486022]">
          Memuat kelas yang tersedia…
        </p>
        <div className="mt-4 h-12 w-72 max-w-full animate-pulse rounded-2xl bg-[#e9eddf]" />
        <div className="mt-8 h-24 w-full animate-pulse rounded-3xl border border-[#dfe3d7] bg-white" />
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-3xl border border-[#dfe3d7] bg-white p-6"
            >
              <div className="flex justify-between">
                <div className="h-4 w-24 rounded bg-[#e9eddf]" />
                <div className="h-6 w-14 rounded-full bg-[#eef3dd]" />
              </div>
              <div className="mt-5 h-7 w-3/4 rounded bg-[#e9eddf]" />
              <div className="mt-3 h-4 w-1/2 rounded bg-[#eef0e9]" />
              <div className="mt-10 flex items-center justify-between border-t border-[#eef0e9] pt-4">
                <div className="h-6 w-24 rounded bg-[#e9eddf]" />
                <div className="h-9 w-24 rounded-full bg-[#e9eddf]" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
