import { ApiError, messageFor, type Question, type QuizDetail } from "./api";

export type ClassInfo = { id: number; name: string };
export type ClassStudent = { fullName: string; studentCode: string };
export type QuizWithSettings = QuizDetail & {
  timeLimitMinutes: number | null;
  submissionDeadlineUtc: string | null;
};
export type Assignment = {
  id: number; title: string; submissionDeadlineUtc: string;
  status: "NotStarted" | "InProgress" | "Expired" | "Submitted";
};
export type PublishedAssignment = Pick<Assignment, "id" | "title" | "submissionDeadlineUtc"> & {
  quizId: number; classId: number; recipientCount: number;
};
export type AttemptQuestion = Question & { options: { id: number; text: string }[]; optionIds: number[] };
export type Attempt = {
  id: number; assignmentId: number; title: string;
  expiresAtUtc: string; serverTimeUtc: string; status: string;
  questions: AttemptQuestion[];
};

export function fieldMessage(error: unknown, field: string) {
  if (!(error instanceof ApiError)) return undefined;
  return Object.entries(error.fields)
    .find(([name]) => name.toLowerCase() === field.toLowerCase())?.[1].join(" ");
}

export function retryLoad(error: unknown, retry: () => void) {
  return error instanceof ApiError && [403, 404].includes(error.status) ? undefined : retry;
}

export function actionMessage(error: unknown, field: string) {
  return fieldMessage(error, field) || messageFor(error);
}

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" });

export function localDate(value: string) {
  return dateFormat.format(new Date(value));
}

export function localDateInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
