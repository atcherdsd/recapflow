import { GoogleGenAI, Type } from "@google/genai";
import { MeetingAnalysisSchema } from "./schema";
import { SYSTEM_PROMPT } from "./prompts";
import type { MeetingAnalysis } from "@/types/meeting";

export class LlmConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LlmConfigError";
  }
}

const geminiResponseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "Краткое резюме встречи в 1-3 предложениях",
    },
    hasTasks: {
      type: Type.BOOLEAN,
      description: "Обсуждались ли на встрече конкретные задачи",
    },
    tasks: {
      type: Type.ARRAY,
      description: "Список задач из встречи",
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "Формулировка задачи",
          },
          assignee: {
            type: Type.STRING,
            nullable: true,
            description:
              "Ответственный, ТОЛЬКО если явно назван для этой задачи",
          },
          dueDate: {
            type: Type.STRING,
            nullable: true,
            description: "Срок, ТОЛЬКО если явно назван для этой задачи",
          },
        },
        required: ["title", "assignee", "dueDate"],
      },
    },
  },
  required: ["summary", "hasTasks", "tasks"],
};

export async function analyzeMeetingTranscript(
  transcript: string,
): Promise<MeetingAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new LlmConfigError(
      "Не задан GEMINI_API_KEY в переменных окружения сервера.",
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: `Расшифровка встречи:\n"""\n${transcript}\n"""`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: geminiResponseSchema,
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Модель вернула пустой ответ.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new Error("Модель вернула невалидный JSON.");
  }

  return MeetingAnalysisSchema.parse(parsedJson);
}
