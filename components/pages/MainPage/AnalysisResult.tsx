"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  ListTodo,
  RefreshCw,
  User,
} from "lucide-react";
import { Badge } from "@/components/uikit/Badge";
import { Button } from "@/components/uikit/Button";
import { AnalysisSkeleton } from "@/components/uikit/Skeleton";
import type { MeetingAnalysis } from "@/types/meeting";

interface AnalysisResultProps {
  result: MeetingAnalysis | null;
  isLoading: boolean;
  error: string | null;
  retryAfterSec?: number;
  onRetry: () => void;
}

export function AnalysisResult({
  result,
  isLoading,
  error,
  retryAfterSec = 0,
  onRetry,
}: AnalysisResultProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const resetTimeoutRef = useRef<number | null>(null);

  const isCoolingDown = retryAfterSec > 0;

  const scheduleReset = (setter: (value: boolean) => void, delayMs: number) => {
    if (resetTimeoutRef.current !== null) {
      window.clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    resetTimeoutRef.current = window.setTimeout(() => {
      setter(false);
      resetTimeoutRef.current = null;
    }, delayMs);
  };

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current !== null) {
        window.clearTimeout(resetTimeoutRef.current);
      }
    };
  }, []);

  const handleCopyMarkdown = async () => {
    if (!result) return;

    const tasksText =
      result.hasTasks && result.tasks.length > 0
        ? result.tasks
            .map((task) => {
              const meta = [
                task.assignee ? task.assignee : null,
                task.dueDate ? `срок: ${task.dueDate}` : null,
              ]
                .filter(Boolean)
                .join(", ");
              return `- ${task.title}${meta ? ` (${meta})` : ""}`;
            })
            .join("\n")
        : "На этой встрече конкретные задачи не обсуждались.";

    const md = `## Резюме встречи\n${result.summary}\n\n## Задачи\n${tasksText}`;

    try {
      await navigator.clipboard.writeText(md);
      setCopyError(false);
      setCopied(true);
      scheduleReset(setCopied, 2000);
    } catch {
      setCopied(false);
      setCopyError(true);
      scheduleReset(setCopyError, 2500);
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Результат разбора
        </h2>

        {result && !isLoading && (
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Скопировано
              </>
            ) : copyError ? (
              "Не удалось скопировать"
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5" />
                Копировать Markdown
              </>
            )}
          </button>
        )}
      </div>

      {isLoading && <AnalysisSkeleton />}

      {!isLoading && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-rose-900">
                  Ошибка при обработке
                </p>
                <p className="mt-1 text-xs text-rose-700">{error}</p>
              </div>
              <Button
                variant="secondary"
                onClick={onRetry}
                disabled={isCoolingDown}
                className="py-1.5 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isCoolingDown
                  ? `Повторить через ${retryAfterSec} с`
                  : "Повторить запрос"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {!isLoading && !error && !result && (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
          <ListTodo className="mb-3 h-8 w-8 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">
            Здесь появятся резюме и список задач
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            Вставьте текст встречи слева и нажмите «Разобрать встречу».
          </p>
        </div>
      )}

      {!isLoading && !error && result && (
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Резюме встречи
            </h3>
            <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 border border-slate-100">
              {result.summary}
            </p>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Задачи
              </h3>
              {result.hasTasks && result.tasks.length > 0 && (
                <Badge variant="slate">{result.tasks.length}</Badge>
              )}
            </div>

            {!result.hasTasks || result.tasks.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-slate-400" />
                На этой встрече конкретные задачи не обсуждались.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {result.tasks.map((task, idx) => (
                  <li
                    key={`${task.title}-${task.assignee ?? ""}-${idx}`}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300"
                  >
                    <p className="text-sm font-medium text-slate-900">
                      {task.title}
                    </p>
                    {(task.assignee || task.dueDate) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {task.assignee && (
                          <Badge variant="blue">
                            <User className="h-3 w-3" />
                            {task.assignee}
                          </Badge>
                        )}
                        {task.dueDate && (
                          <Badge variant="amber">
                            <Calendar className="h-3 w-3" />
                            {task.dueDate}
                          </Badge>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
