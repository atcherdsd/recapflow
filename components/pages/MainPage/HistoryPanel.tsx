"use client";

import { Clock, Trash2 } from "lucide-react";
import type { HistoryItem } from "@/types/meeting";
import { useState } from "react";
import { ConfirmDialog } from "@/components/uikit/ConfirmDialog";

interface HistoryPanelProps {
  items: HistoryItem[];
  disabled?: boolean;
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export function HistoryPanel({
  items,
  disabled = false,
  onSelect,
  onClear,
}: HistoryPanelProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (items.length === 0) return null;

  function handleConfirmClear() {
    setIsConfirmOpen(false);
    onClear();
  }

  return (
    <>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Последние разборы
            </h2>
            <span className="text-xs text-slate-400">({items.length})</span>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => setIsConfirmOpen(true)}
            className="inline-flex items-center gap-1 text-xs text-slate-400 transition-colors hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Очистить
          </button>
        </div>

        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const taskCount = item.result.hasTasks
              ? item.result.tasks.length
              : 0;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(item)}
                  className="flex h-full w-full flex-col items-start rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-all hover:border-blue-300 hover:bg-blue-50/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="mb-1 flex w-full items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>{item.createdAt}</span>
                    <span>
                      {taskCount > 0 ? `Задач: ${taskCount}` : "Без задач"}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-700">
                    {item.transcriptSnippet || "Без заголовка"}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Очистить историю разборов?"
        description={`Будут удалены все сохранённые записи (${items.length}). Отменить это действие будет нельзя.`}
        confirmLabel="Очистить"
        cancelLabel="Отмена"
        onConfirm={handleConfirmClear}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
