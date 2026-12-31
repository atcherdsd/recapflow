export function AnalysisSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-3">
        <div className="h-4 w-32 rounded-md bg-slate-200" />
        <div className="h-4 w-full rounded-md bg-slate-200/80" />
        <div className="h-4 w-5/6 rounded-md bg-slate-200/80" />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-28 rounded-md bg-slate-200" />
        <div className="h-16 w-full rounded-xl bg-slate-100 border border-slate-200/60" />
        <div className="h-16 w-full rounded-xl bg-slate-100 border border-slate-200/60" />
      </div>
    </div>
  );
}
