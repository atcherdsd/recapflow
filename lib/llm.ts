import { GoogleGenAI, Type } from "@google/genai";
import { MeetingAnalysisSchema } from "./schema";
import { SYSTEM_PROMPT } from "./prompts";
import type { MeetingAnalysis } from "@/types/meeting";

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
            description: "Ответственный, ТОЛЬКО если явно назван для этой задачи",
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
  transcript: string
): Promise<MeetingAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Не задан GEMINI_API_KEY в переменных окружения сервера.");
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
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

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Модель вернула пустой ответ.");
  }

  const parsedJson = JSON.parse(rawText);
  return MeetingAnalysisSchema.parse(parsedJson);
}
