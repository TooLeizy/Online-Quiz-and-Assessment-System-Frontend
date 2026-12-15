export type SubmissionReceipt = { submissionId: number; submittedAtUtc: string };
export type AssignmentHistoryItem = {
  assignmentId: number;
  quizId: number;
  title: string;
  classId: number;
  className: string;
  publishedAtUtc: string;
  submissionDeadlineUtc: string;
  scoresReleasedAtUtc: string | null;
};
export type ScoreRelease = { scoresReleasedAtUtc: string };
export type TeacherResults = {
  assignmentId: number;
  scoresReleasedAtUtc: string | null;
  submittedCount: number;
  assignedCount: number;
  students: { studentId: number; fullName: string; score: number | null; maxScore: number | null }[];
};
export type StudentResult =
  | { status: "NotSubmitted" | "PendingRelease"; score: null; maxScore: null }
  | { status: "Released"; score: number; maxScore: number };

export const studentResultUrl = (id: number) => `/student/assignments/${id}/result`;
export const teacherResultsUrl = (id: number) => `/teacher/assignments/${id}/results`;

export function scoreText(score: number, maxScore: number) {
  const format = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 20 });
  return `${format.format(score)} / ${format.format(maxScore)}`;
}
