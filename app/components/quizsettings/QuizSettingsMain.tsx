import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { api, json, messageFor } from "../../lib/api";
import { fieldMessage, localDateInput, retryLoad, type QuizWithSettings } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";

export default function QuizSettingsMain() {
  const { quizId } = useParams();
  const base = `/teacher/quizzes/${quizId}`;
  const path = `/quizzes/${encodeURIComponent(quizId ?? "")}`;
  const { data, error, loading, retry } = useApiData<QuizWithSettings>(path);

  return (
    <>
      <Link className="back-link" to={`${base}/edit`}><Icon name="back" /> Chỉnh sửa đề nháp</Link>
      <header className="page-header"><div><h1>Cài đặt thời gian</h1>{data && <p>{data.title}</p>}</div></header>
      {loading && <Loading />}
      {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
      {data && <SettingsForm key={data.id} quiz={data} path={path} assignTo={`${base}/assign`} />}
    </>
  );
}

function SettingsForm({ quiz, path, assignTo }: { quiz: QuizWithSettings; path: string; assignTo: string }) {
  const [minutes, setMinutes] = useState(String(quiz.timeLimitMinutes ?? ""));
  const [deadline, setDeadline] = useState(localDateInput(quiz.submissionDeadlineUtc));
  const [saved, setSaved] = useState({ minutes, deadline });
  const [errors, setErrors] = useState<{ minutes?: string; deadline?: string; form?: string }>({});
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(false);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const canAssign = !pending && minutes === saved.minutes && deadline === saved.deadline &&
    Number(minutes) > 0 && new Date(deadline).getTime() > Date.now();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setNotice(false);
    const limit = Number(minutes);
    const date = new Date(deadline);
    const validation = {
      minutes: Number.isInteger(limit) && limit > 0 ? undefined : "Nhập số phút nguyên lớn hơn 0.",
      deadline: date.getTime() > Date.now() ? undefined : "Chọn hạn nộp trong tương lai.",
    };
    setErrors(validation);
    if (validation.minutes || validation.deadline) return;
    setPending(true);
    try {
      const result = await api<QuizWithSettings>(`${path}/settings`, json("PUT", {
        timeLimitMinutes: limit, submissionDeadlineUtc: date.toISOString(),
      }));
      const next = { minutes: String(result.timeLimitMinutes ?? ""), deadline: localDateInput(result.submissionDeadlineUtc) };
      setSaved(next);
      setMinutes(next.minutes);
      setDeadline(next.deadline);
      setNotice(true);
    } catch (error) {
      const minutes = fieldMessage(error, "timeLimitMinutes");
      const deadline = fieldMessage(error, "submissionDeadlineUtc");
      setErrors({ minutes, deadline, form: minutes || deadline ? undefined : messageFor(error) });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="panel editor-panel form-stack" onSubmit={submit} noValidate>
      <div className="field-grid">
        <label className="field">Thời lượng mỗi lượt (phút)
          <input type="number" min={1} step={1} value={minutes} onChange={(event) => setMinutes(event.target.value)}
            required readOnly={pending} aria-invalid={Boolean(errors.minutes)}
            aria-describedby={errors.minutes ? "time-limit-error" : undefined} />
          {errors.minutes && <span className="field-error" id="time-limit-error" role="alert">{errors.minutes}</span>}
        </label>
        <label className="field">Hạn nộp
          <input type="datetime-local" step={1} value={deadline} onChange={(event) => setDeadline(event.target.value)}
            required readOnly={pending} aria-invalid={Boolean(errors.deadline)}
            aria-describedby={errors.deadline ? "deadline-zone deadline-error" : "deadline-zone"} />
          <span className="field-help" id="deadline-zone">Múi giờ thiết bị ({timeZone})</span>
          {errors.deadline && <span className="field-error" id="deadline-error" role="alert">{errors.deadline}</span>}
        </label>
      </div>
      {notice && minutes === saved.minutes && deadline === saved.deadline && <p className="feedback success" role="status">Đã lưu cài đặt.</p>}
      {errors.form && <p className="feedback error" role="alert">{errors.form}</p>}
      <footer className="form-footer">
        {canAssign && <Link className="button secondary" to={assignTo}>Giao đề</Link>}
        <button className="button primary" disabled={pending}>{pending ? "Đang lưu…" : "Lưu cài đặt"}</button>
      </footer>
    </form>
  );
}
