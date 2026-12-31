import { z } from "zod";
import {
  AnalyzeRequestSchema,
  MeetingAnalysisSchema,
  TaskItemSchema,
} from "@/lib/schema";

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type TaskItem = z.infer<typeof TaskItemSchema>;
export type MeetingAnalysis = z.infer<typeof MeetingAnalysisSchema>;

export interface HistoryItem {
  id: string;
  createdAt: string;
  transcriptSnippet: string;
  transcript: string;
  result: MeetingAnalysis;
}

export type ApiStatus =
  | "configured"
  | "missing"
  | "auth_error"
  | "rate_limited"
  | "error";
