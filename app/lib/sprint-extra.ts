import type { Role } from "./api";

export type UserProfile = {
  id: number;
  username: string;
  fullName: string | null;
  role: Role;
  personCode: string | null;
  gender: string | null;
};

export type AdminClass = {
  id: number;
  name: string;
  teacherId: number;
  teacherName: string;
};

export type StudentImportResult = {
  addedCount: number;
  skippedCount: number;
  errorCount: number;
  rows: {
    rowNumber: number;
    studentCode: string | null;
    status: "Added" | "Skipped" | "Error";
    message: string | null;
  }[];
};
