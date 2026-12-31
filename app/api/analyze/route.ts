import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AnalyzeRequestSchema } from "@/lib/schema";
import { analyzeMeetingTranscript, LlmConfigError } from "@/lib/llm";
import { checkRateLimit, type RateLimitResult } from "@/lib/rate-limit";

const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

function getClientKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function buildRateLimitHeaders(rateLimit: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(rateLimit.resetAtSec),
  };
}

function getUpstreamStatus(error: unknown): number | null {
  if (typeof error === "object" && error !== null && "status" in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return null;
}

function isAuthError(error: unknown): boolean {
  const status = getUpstreamStatus(error);
  if (status === 401 || status === 403) return true;

  if (error instanceof Error) {
    const msg = error.message.toUpperCase();
    return (
      msg.includes("API_KEY_INVALID") ||
      msg.includes("API KEY NOT VALID") ||
      msg.includes("PERMISSION_DENIED")
    );
  }

  return false;
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const rateLimit = checkRateLimit(
    `analyze:${clientKey}`,
    RATE_LIMIT,
    RATE_WINDOW_MS,
  );
  const rateLimitHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Слишком много запросов. Повторите попытку через ${rateLimit.retryAfterSec} сек.`,
      },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders,
          "Retry-After": String(rateLimit.retryAfterSec),
        },
      },
    );
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Некорректный JSON в теле запроса." },
        { status: 400, headers: rateLimitHeaders },
      );
    }

    const { transcript } = AnalyzeRequestSchema.parse(body);
    const analysis = await analyzeMeetingTranscript(transcript);

    return NextResponse.json(analysis, {
      status: 200,
      headers: rateLimitHeaders,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Некорректные данные запроса." },
        { status: 400, headers: rateLimitHeaders },
      );
    }

    if (error instanceof LlmConfigError) {
      console.error("[POST /api/analyze config error]:", error.message);
      return NextResponse.json(
        {
          error:
            "Сервис анализа временно недоступен из-за ошибки конфигурации сервера.",
        },
        { status: 500, headers: rateLimitHeaders },
      );
    }

    if (isAuthError(error)) {
      const upstreamStatus = getUpstreamStatus(error);
      console.error("[POST /api/analyze auth error]:", error);

      return NextResponse.json(
        {
          error:
            "Ошибка авторизации AI API. Проверьте валидность GEMINI_API_KEY.",
        },
        {
          status: upstreamStatus === 403 ? 403 : 401,
          headers: rateLimitHeaders,
        },
      );
    }

    console.error("[POST /api/analyze error]:", error);

    return NextResponse.json(
      {
        error:
          "Не удалось обработать встречу. Проверьте соединение или повторите попытку через пару секунд.",
      },
      { status: 500, headers: rateLimitHeaders },
    );
  }
}
