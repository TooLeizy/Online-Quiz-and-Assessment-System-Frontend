import { useEffect, useRef, useState } from "react";
import { ApiError, api, json, messageFor } from "../../lib/api";
import type { AttemptQuestion } from "../../lib/sprint2";

type Answer = { optionIds: number[]; status: "saved" | "saving" | "error"; error?: string };

export function useAnswerSaves(path: string, questions: AttemptQuestion[], expiresAt: number, onConflict: () => void) {
  const [answers, setAnswers] = useState<Record<number, Answer>>(() => Object.fromEntries(
    questions.map((question) => [question.id, { optionIds: question.optionIds, status: "saved" }]),
  ));
  const current = useRef(answers);
  const running = useRef(new Map<number, AbortController>());
  const locked = useRef(false);

  useEffect(() => {
    const requests = running.current;
    return () => {
      for (const request of requests.values()) request.abort();
      requests.clear();
    };
  }, []);

  function update(id: number, answer: Answer) {
    current.current = { ...current.current, [id]: answer };
    setAnswers(current.current);
  }

  function canSave() {
    return !locked.current && performance.now() < expiresAt;
  }

  async function save(id: number) {
    if (running.current.has(id)) return;
    const controller = new AbortController();
    running.current.set(id, controller);
    try {
      while (!controller.signal.aborted) {
        const submitted = current.current[id];
        if (!canSave()) {
          update(id, { ...submitted, status: "error", error: "Hết giờ trước khi lưu câu trả lời." });
          break;
        }
        try {
          await api<void>(`${path}/answers/${id}`, {
            ...json("PUT", { optionIds: submitted.optionIds }),
            signal: controller.signal,
          });
        } catch (error) {
          if (controller.signal.aborted) break;
          if (error instanceof ApiError && error.status === 409) {
            locked.current = true;
            onConflict();
          }
          update(id, { ...current.current[id], status: "error", error: messageFor(error) });
          break;
        }
        if (controller.signal.aborted) break;
        if (current.current[id] === submitted) {
          update(id, { ...submitted, status: "saved" });
          break;
        }
      }
    } finally {
      if (running.current.get(id) === controller) running.current.delete(id);
    }
  }

  function change(id: number, optionIds: number[]) {
    if (!canSave()) return;
    update(id, { optionIds, status: "saving" });
    void save(id);
  }

  return { answers, change, hasUnsaved: () => Object.values(current.current).some((answer) => answer.status !== "saved") };
}
