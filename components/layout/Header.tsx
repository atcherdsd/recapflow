"use client";

import { Sparkles } from "lucide-react";
import type { ApiStatus } from "@/types/meeting";
import { Container } from "./Container";

interface HeaderProps {
  status: ApiStatus;
}

const STATUS_META: Record<
  ApiStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  configured: {
    label: "AI сервер готов",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  missing: {
    label: "Нет ключа AI API",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },
  auth_error: {
    label: "Ошибка ключа",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
  rate_limited: {
    label: "Лимит запросов",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },
  error: {
    label: "Сервис недоступен",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
};

export function Header({ status }: HeaderProps) {
  const currentStatus = STATUS_META[status];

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

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${currentStatus.badgeClass}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${currentStatus.dotClass}`}
          />
          {currentStatus.label}
        </span>
      </Container>
    </header>
  );
}
