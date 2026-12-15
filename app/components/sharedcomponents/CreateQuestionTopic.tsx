import { useRef, useState, type FormEvent } from "react";
import { ApiError, api, json } from "../../lib/api";
import { actionMessage } from "../../lib/sprint2";
import type { QuestionTopic } from "../../lib/sprint4";
import Modal from "./Modal";

export default function CreateQuestionTopic({ onClose, onCreated }: {
  onClose: () => void;
  onCreated: (name: string, topic?: QuestionTopic) => void;
}) {
  const [name, setName] = useState("");
  const [issue, setIssue] = useState("");
  const [pending, setPending] = useState(false);
  const locked = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 150) {
      setIssue("Tên chủ đề cần từ 1 đến 150 ký tự.");
      return;
    }

    locked.current = true;
    setPending(true);
    setIssue("");
    try {
      const topic = await api<QuestionTopic | undefined>("/question-topics", json("POST", { name: trimmed }));
      onCreated(trimmed, topic);
    } catch (error) {
      setIssue(error instanceof ApiError && error.status === 409
        ? "Chủ đề này đã tồn tại." : actionMessage(error, "name"));
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  return <Modal title="Tạo chủ đề" titleId="create-question-topic" onClose={() => !locked.current && onClose()}>
    <form className="form-stack" onSubmit={submit} noValidate>
      <label className="field">
        Tên chủ đề
        <input value={name} onChange={(event) => setName(event.target.value)} readOnly={pending} required
          data-modal-initial-focus aria-invalid={Boolean(issue)} aria-describedby={issue ? "topic-name-error" : undefined} />
        {issue && <span className="field-error" id="topic-name-error" role="alert">{issue}</span>}
      </label>
      <div className="form-footer">
        <button className="button secondary" type="button" disabled={pending} onClick={onClose}>Hủy</button>
        <button className="button primary" type="submit" disabled={pending}>{pending ? "Đang tạo…" : "Tạo chủ đề"}</button>
      </div>
    </form>
  </Modal>;
}
