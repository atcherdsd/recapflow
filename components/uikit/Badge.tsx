export function Badge({
  children,
  variant = "slate",
}: {
  children: React.ReactNode;
  variant?: "slate" | "blue" | "amber";
}) {
  const styles = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200/70",
    amber: "bg-amber-50 text-amber-700 border-amber-200/70",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
