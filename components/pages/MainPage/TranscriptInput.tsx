"use client";

import { FileText, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/uikit/Button";
import { TRANSCRIPT_PRESETS } from "@/data/presets";
import { useState } from "react";

interface TranscriptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validationError: string | null;
  retryAfterSec?: number;
  maxLength?: number;
}

export function TranscriptInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  validationError,
  retryAfterSec = 0,
  maxLength = 20000,
}: TranscriptInputProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  const selectedPreset = TRANSCRIPT_PRESETS.find(
    (preset) => preset.id === selectedPresetId,
  );
  const isCoolingDown = retryAfterSec > 0;
  const isDisabled = isLoading || isCoolingDown;

  const handleSelectPreset = (presetId: string, text: string) => {
    setSelectedPresetId(presetId);
    onChange(text);
  };

  const handleClear = () => {
    setSelectedPresetId(null);
    onChange("");
  };

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">
            Расшифровка встречи
          </h2>
        </div>
        {value.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Очистить
          </button>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {TRANSCRIPT_PRESETS.map((preset) => {
          const isActive = preset.id === selectedPresetId;

          return (
            <button
              key={preset.id}
              type="button"
              title={preset.description}
              onClick={() => handleSelectPreset(preset.id, preset.text)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {selectedPreset?.description && (
        <p
          id="preset-description"
          className="mb-3 text-[11px] leading-snug text-slate-500"
        >
          {selectedPreset.description}
        </p>
      )}

      <textarea
        id="transcript"
        name="transcript"
        value={value}
        placeholder="Вставьте текст встречи или выберите один из примеров выше..."
        aria-invalid={Boolean(validationError)}
        aria-describedby={
          [
            selectedPreset?.description ? "preset-description" : null,
            validationError ? "transcript-error" : null,
          ]
            .filter(Boolean)
            .join(" ") || undefined
        }
        rows={10}
        onChange={(e) => {
          setSelectedPresetId(null);
          onChange(e.target.value);
        }}
        className={`w-full resize-y rounded-xl border bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
          validationError
            ? "border-rose-300 focus:ring-rose-500/20"
            : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
        }`}
      />

      {validationError && (
        <p
          id="transcript-error"
          role="alert"
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {validationError}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-400">
          {value.length.toLocaleString("ru-RU")} /{" "}
          {maxLength.toLocaleString("ru-RU")} симв.
        </span>

        <Button onClick={onSubmit} isLoading={isLoading} disabled={isDisabled}>
          {!isLoading && !isCoolingDown && <Sparkles className="h-4 w-4" />}
          {isLoading
            ? "Анализируем..."
            : isCoolingDown
              ? `Повторить через ${retryAfterSec} с`
              : "Разобрать встречу"}
        </Button>
      </div>
    </section>
  );
}
