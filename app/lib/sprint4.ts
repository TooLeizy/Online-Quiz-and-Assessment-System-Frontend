import type { Question } from "./api";

export type QuestionTopic = { id: number; name: string };
export type EditableQuestion = Question & {
  topicId: number | null;
  options: { id: number; text: string; isCorrect: boolean }[];
};
export type QuestionFilters = { keyword: string; topicId: string };
export const emptyQuestionFilters: QuestionFilters = { keyword: "", topicId: "" };

export function questionQuery(filters: QuestionFilters, page = 1) {
  const params = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (filters.keyword.trim()) params.set("keyword", filters.keyword.trim());
  if (filters.topicId) params.set("topicId", filters.topicId);
  return params;
}

export type AssignmentAnalytics = {
  assignmentId: number;
  submissionCount: number;
  averageScore: number | null;
  scoreDistribution: { score: number; count: number }[];
  questions: {
    questionId: number;
    position: number;
    text: string;
    correctCount: number;
    correctResponsePercentage: number | null;
  }[];
};
