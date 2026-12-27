import { Sparkles } from "lucide-react";
import { Container } from "./Container";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              RecapFlow
            </span>
            <p className="text-xs text-slate-500">
              Резюме встреч и задачи без лишнего чтения
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Gemini AI Ready
        </span>
      </Container>
    </header>
  );
}
