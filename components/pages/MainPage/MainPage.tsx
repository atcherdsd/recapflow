"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";
import { TranscriptInput } from "./TranscriptInput";
import { AnalysisResult } from "./AnalysisResult";
import type { ApiStatus, HistoryItem, MeetingAnalysis } from "@/types/meeting";
import { parseRetryAfter } from "@/utils/parseRetryAfter";
import { useMeetingHistory } from "@/hooks/useMeetingHistory";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { HistoryPanel } from "./HistoryPanel";

interface MainPageProps {
  initialApiConfigured: boolean;
}

export function MainPage({ initialApiConfigured }: MainPageProps) {
  const [hasAuthError, setHasAuthError] = useState(false);
  const [hasRequestError, setHasRequestError] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<MeetingAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [retryAfterSec, setRetryAfterSec] = useState<number>(0);

  const abortControllerRef = useRef<AbortController | null>(null);

  const { items: historyItems, addItem, clearHistory } = useMeetingHistory();

  const apiStatus: ApiStatus = !initialApiConfigured
    ? "missing"
    : retryAfterSec > 0
      ? "rate_limited"
      : hasAuthError
        ? "auth_error"
        : hasRequestError
          ? "error"
          : "configured";

  const handleAnalyze = async () => {
    setValidationError(null);
    setApiError(null);

    if (!transcript.trim()) {
      setValidationError(
        "Пожалуйста, введите текст встречи перед запуском анализа.",
      );
      return;
    }

    setHasRequestError(false);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
        signal: controller.signal,
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 429) {
          const seconds = parseRetryAfter(response.headers.get("Retry-After"));
          setRetryAfterSec(seconds);
          setHasAuthError(false);
          setHasRequestError(false);

          throw new Error(
            getErrorMessage(
              data,
              `Слишком много запросов. Повторите через ${seconds} сек.`,
            ),
          );
        }

        if (response.status === 401 || response.status === 403) {
          setRetryAfterSec(0);
          setHasAuthError(true);
          setHasRequestError(false);

          throw new Error(
            getErrorMessage(data, "Ошибка авторизации AI API. Проверьте ключ."),
          );
        }

        setRetryAfterSec(0);
        setHasAuthError(false);
        setHasRequestError(true);
        throw new Error(
          getErrorMessage(data, "Ошибка сервера при обработке текста."),
        );
      }

      setRetryAfterSec(0);
      setHasAuthError(false);
      setHasRequestError(false);

      const analysis = data as MeetingAnalysis;
      setResult(analysis);
      addItem(transcript, analysis);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setHasRequestError(true);
      setApiError(
        err instanceof Error
          ? err.message
          : "Не удалось связаться с сервером. Попробуйте еще раз.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    abortControllerRef.current?.abort();
    setValidationError(null);
    setApiError(null);
    setHasAuthError(false);
    setHasRequestError(false);
    setTranscript(item.transcript);
    setResult(item.result);
  };

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (retryAfterSec <= 0) return;

    const timer = window.setInterval(() => {
      setRetryAfterSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [retryAfterSec]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header status={apiStatus} />

      <main className="flex-1 py-8 sm:py-10">
        <Container>
          <div className="mb-8 max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Из расшифровки встречи&nbsp;&ndash; в&nbsp;четкий план действий
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Вставьте текст разговора - сервис выделит главное и соберет список
              поставленных задач и ответственных за их выполнение.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
            <TranscriptInput
              value={transcript}
              isLoading={isLoading}
              validationError={validationError}
              retryAfterSec={retryAfterSec}
              onChange={(val) => {
                setTranscript(val);
                if (validationError) setValidationError(null);
              }}
              onSubmit={handleAnalyze}
            />

            <AnalysisResult
              result={result}
              isLoading={isLoading}
              error={apiError}
              retryAfterSec={retryAfterSec}
              onRetry={handleAnalyze}
            />
          </div>

          <HistoryPanel
            items={historyItems}
            onSelect={handleSelectHistory}
            onClear={clearHistory}
            disabled={isLoading}
          />
        </Container>
      </main>
    </div>
  );
}
