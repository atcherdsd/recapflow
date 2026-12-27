import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  transcript: z
    .string()
    .trim()
    .min(20, "Пожалуйста, вставьте текст расшифровки встречи (минимум 20 символов).")
    .max(20000, "Текст слишком длинный (максимум 20 000 символов)."),
});

export const TaskItemSchema = z.object({
  title: z.string().min(1),
  assignee: z.string().nullable(),
  dueDate: z.string().nullable(),
});

export const MeetingAnalysisSchema = z.object({
  summary: z.string().min(1),
  hasTasks: z.boolean(),
  tasks: z.array(TaskItemSchema),
});
