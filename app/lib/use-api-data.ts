import { useEffect, useState } from "react";
import { api } from "./api";

type LoadState<T> = { data?: T; error?: unknown };

export function useApiData<T>(path: string | null, refreshWhenVisible = false) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ path: string; attempt: number; state: LoadState<T> }>();

  useEffect(() => {
    if (!refreshWhenVisible || !path) return;
    function refresh() {
      if (document.visibilityState === "visible") setAttempt((value) => value + 1);
    }
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [path, refreshWhenVisible]);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ path, attempt, state: { data } });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setResult({ path, attempt, state: { error } });
      },
    );
    return () => controller.abort();
  }, [path, attempt]);

  const current = result?.path === path && result.attempt === attempt ? result.state : undefined;
  return { ...current, loading: Boolean(path && !current), retry: () => setAttempt((value) => value + 1) };
}
