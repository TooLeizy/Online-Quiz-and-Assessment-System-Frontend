export type Role = "Teacher" | "Student" | "Admin";
export type QuestionType = "MultipleChoice" | "MultipleSelect" | "TrueFalse";
export const questionLabels: Record<QuestionType, string> = {
  MultipleChoice: "Một đáp án",
  MultipleSelect: "Nhiều đáp án",
  TrueFalse: "Đúng / Sai",
};

export interface Question {
  id: number;
  type: QuestionType;
  text: string;
}

export interface QuizSummary {
  id: number;
  title: string;
  status: string;
  updatedAt: string;
  questionCount?: number;
}

export interface QuizDetail {
  id: number;
  title: string;
  status: string;
  questions: Question[];
}

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
}

interface Access {
  accessToken: string;
  expiresIn: number;
  role: Role;
}

interface Session extends Access {
  refreshToken: string;
  refreshExpiresIn: number;
  expiresAt: number;
  refreshExpiresAt: number;
}

export const roleHome: Record<Role, string> = {
  Teacher: "/teacher/questions",
  Student: "/student/assignments",
  Admin: "/admin",
};

const sessionKey = "quizspace.session";
const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
let refreshing: Promise<Session> | undefined;

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(sessionKey);
    return raw ? JSON.parse(raw) as Session : null;
  } catch {
    return null;
  }
}

function saveSession(session: Session) {
  sessionStorage.setItem(sessionKey, JSON.stringify(session));
}

export function logout() {
  sessionStorage.removeItem(sessionKey);
}

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string[]> = {}) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body instanceof FormData) {
    headers.delete("Content-Type");
  } else if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`${apiBase}/api${path}`, { ...options, headers });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError(0, "Không thể kết nối máy chủ. Vui lòng thử lại.");
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const messages: Record<number, string> = {
      400: "Dữ liệu chưa hợp lệ. Vui lòng kiểm tra lại.",
      401: "Phiên đăng nhập đã hết hạn.",
      403: "Bạn không có quyền thực hiện thao tác này.",
      404: "Nội dung này không khả dụng.",
      409: path === "/users"
        ? "Tên đăng nhập hoặc mã tài khoản đã tồn tại."
        : "Yêu cầu xung đột với trạng thái hiện tại.",
    };
    const conflict = response.status === 409 && path !== "/users" ? problem?.detail || problem?.title : undefined;
    throw new ApiError(response.status, conflict || messages[response.status] || "Đã xảy ra lỗi. Vui lòng thử lại.", problem?.errors);
  }
  if (response.status === 204) return undefined as T;
  if (response.status === 201) {
    const body = await response.text();
    return body.trim() ? JSON.parse(body) as T : undefined as T;
  }
  return response.json();
}

export function messageFor(error: unknown) {
  return error instanceof ApiError ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export function json(method: string, data: unknown): RequestInit {
  return { method, body: JSON.stringify(data) };
}

export async function login(username: string, password: string) {
  const session = await request<Omit<Session, "expiresAt" | "refreshExpiresAt">>(
    "/auth/login", json("POST", { username, password }),
  );
  saveSession({
    ...session,
    expiresAt: Date.now() + session.expiresIn * 1000,
    refreshExpiresAt: Date.now() + session.refreshExpiresIn * 1000,
  });
  return session.role;
}

function expireSession(session: Session) {
  if (getSession()?.refreshToken !== session.refreshToken) return;
  logout();
  window.location.replace("/login");
}

function refresh(session: Session) {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      if (Date.now() >= session.refreshExpiresAt) throw new ApiError(401, "Phiên đăng nhập đã hết hạn.");
      const access = await request<Access>("/auth/refresh", json("POST", { refreshToken: session.refreshToken }));
      if (getSession()?.refreshToken !== session.refreshToken) {
        throw new ApiError(401, "Phiên đăng nhập đã thay đổi.");
      }
      const updated = { ...session, ...access, expiresAt: Date.now() + access.expiresIn * 1000 };
      saveSession(updated);
      return updated;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession(session);
      throw error;
    }
  })().finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const session = getSession();
  if (!session) throw new ApiError(401, "Vui lòng đăng nhập để tiếp tục.");
  if (Date.now() >= session.expiresAt) {
    const updated = await refresh(session);
    return request<T>(path, options, updated.accessToken);
  }
  try {
    return await request<T>(path, options, session.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || options.signal?.aborted) throw error;
    const current = getSession();
    if (current?.refreshToken !== session.refreshToken) throw error;
    const updated = current.accessToken === session.accessToken ? await refresh(current) : current;
    return request<T>(path, options, updated.accessToken);
  }
}
