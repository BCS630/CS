import SocietyPortal from "@/components/society-portal";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-700">
              Cosmos Housing Co-operative Society
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Society portal and document drive
            </div>
          </div>
          <div className="hidden rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 sm:block">
            MongoDB + Next.js backend
          </div>
        </div>
      </header>
      <SocietyPortal />
    </div>
  );
}
