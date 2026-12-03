import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useBeforeUnload, useBlocker, useLocation, useNavigationType, useParams } from "react-router";
import { api, questionLabels } from "../../lib/api";
import { retryLoad, type Attempt } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";
import { useAnswerSaves } from "./use-answer-saves";

type OpenAttempt = { attempt: Attempt; receivedAt: number };

export default function AttemptMain() {
  const { assignmentId } = useParams();
  const { state, key } = useLocation();
  const navType = useNavigationType();
  const initial = navType === "PUSH" && state?.attempt?.assignmentId === Number(assignmentId)
    ? state as OpenAttempt : undefined;
  const path = `/student/assignments/${encodeURIComponent(assignmentId ?? "")}/attempt`;
  return <AttemptPage key={key} path={path} initial={initial} />;
}

function AttemptPage({ path, initial }: { path: string; initial?: OpenAttempt }) {
  const { data, error, loading, retry } = useApiData<Attempt>(initial ? null : path);
  const receivedAt = useRef<number | undefined>(initial?.receivedAt);
  const attempt = initial?.attempt ?? data;
  if (attempt && receivedAt.current === undefined) receivedAt.current = performance.now();

  return (
    <>
      <Link className="back-link" to="/student/assignments"><Icon name="back" /> Bài được giao</Link>
      {loading && <Loading />}
      {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
      {attempt && receivedAt.current !== undefined && <AttemptForm attempt={attempt} receivedAt={receivedAt.current} path={path} />}
    </>
  );
}

function AttemptForm({ attempt, receivedAt, path }: { attempt: Attempt; receivedAt: number; path: string }) {
  const [index, setIndex] = useState(0);
  const [review, setReview] = useState(false);
  const [now, setNow] = useState(receivedAt);
  const [expiredOnServer, setExpiredOnServer] = useState(attempt.status === "Expired");
  const [timing, setTiming] = useState({ attempt, receivedAt });
  const end = timing.receivedAt + (Date.parse(timing.attempt.expiresAtUtc) - Date.parse(timing.attempt.serverTimeUtc));
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  const expired = expiredOnServer || seconds === 0;
  const displayTime = expired ? "00:00" : `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);

  const { answers, change, hasUnsaved } = useAnswerSaves(path, attempt.questions,
    expiredOnServer ? Number.NEGATIVE_INFINITY : end, () => {
      setExpiredOnServer(true);
      void api<Attempt>(path).then(
        (fresh) => setTiming({ attempt: fresh, receivedAt: performance.now() }),
        () => undefined,
      );
    },
  );

  const hasPending = Object.values(answers).some((answer) => answer.status === "saving");
  const blocker = useBlocker(() => hasUnsaved());
  useBeforeUnload(useCallback((event) => {
    if (!hasUnsaved()) return;
    event.preventDefault();
    event.returnValue = "";
  }, [hasUnsaved]));

  useEffect(() => {
    if (expired) return;
    const tick = () => setNow(performance.now());
    tick();
    const timer = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [expired]);

  useEffect(() => {
    if (review) reviewHeading.current?.focus();
    else questionHeading.current?.focus();
  }, [index, review]);

  function showQuestion(next: number) {
    setIndex(next);
    setReview(false);
  }

  const question = attempt.questions[index];
  const answer = question ? answers[question.id] : undefined;
  const multiple = question?.type === "MultipleSelect";

  return (
    <>
      <header className="page-header"><div><h1>{attempt.title}</h1></div></header>
      <div className="panel attempt-toolbar">
        <span>{review ? "Xem lại đáp án" : question ? `Câu ${index + 1} / ${attempt.questions.length}` : "Đề không có câu hỏi"}</span>
        <span className="attempt-time" role="timer" aria-label="Thời gian còn lại">{displayTime}</span>
      </div>
      {expired && <p className="feedback error" role="alert">Đã hết giờ. Bạn có thể xem lại câu trả lời.</p>}
      {review ? <section className="panel editor-panel form-stack">
        <h2 ref={reviewHeading} tabIndex={-1}>Xem lại đáp án</h2>
        <ul className="item-list review-grid">{attempt.questions.map((item, position) => {
          const saved = answers[item.id];
          return <li key={item.id}><button type="button" className="button secondary review-card" onClick={() => showQuestion(position)}>
            <strong>Câu {position + 1}</strong>
            <span>{saved.optionIds.length ? "Đã trả lời" : "Chưa trả lời"}</span>
            <small>{saved.status === "saved" ? "Đã lưu" : saved.status === "saving" ? "Đang lưu…" : "Chưa lưu"}</small>
          </button></li>;
        })}</ul>
        <button className="button secondary sprint-fit" type="button" onClick={() => setReview(false)}>Quay lại câu {index + 1}</button>
      </section> : question && answer ? <section className="panel editor-panel form-stack">
        <span className="badge">{questionLabels[question.type]}</span>
        <h2 id="attempt-question-text" ref={questionHeading} tabIndex={-1}>{question.text}</h2>
        <fieldset className="attempt-options" aria-labelledby="attempt-question-text" disabled={expired}>
          {question.options.map((option) => <label className="attempt-option" key={option.id}>
            <input
              type={multiple ? "checkbox" : "radio"} name={`answer-${question.id}`}
              checked={answer.optionIds.includes(option.id)}
              onChange={(event) => {
                const next = multiple
                  ? event.target.checked ? [...answer.optionIds, option.id] : answer.optionIds.filter((id) => id !== option.id)
                  : [option.id];
                change(question.id, next);
              }} />
            {option.text}
          </label>)}
        </fieldset>
        <div className="actions answer-actions">
          <button className="button secondary" type="button" disabled={expired || !answer.optionIds.length}
            onClick={() => change(question.id, [])}>Xóa câu trả lời</button>
          <span className={answer.status === "error" ? "field-error" : "field-help"} role="status">
            {answer.status === "saved" ? "Đã lưu" : answer.status === "saving" ? "Đang lưu…" : `Chưa lưu · ${answer.error}`}
          </span>
          {answer.status === "error" && !expired && <button className="button secondary" type="button"
            onClick={() => change(question.id, answer.optionIds)}>Thử lại</button>}
        </div>
        <footer className="form-footer">
          <button className="button secondary" type="button" disabled={index === 0} onClick={() => showQuestion(index - 1)}>Câu trước</button>
          <button className="button secondary" type="button" disabled={index === attempt.questions.length - 1} onClick={() => showQuestion(index + 1)}>Câu sau</button>
          <button className="button primary" type="button" onClick={() => setReview(true)}>Xem lại đáp án</button>
        </footer>
      </section> : <div className="panel editor-panel"><p>Đề kiểm tra này chưa có câu hỏi.</p></div>}
      {blocker.state === "blocked" && <Modal title="Rời lượt làm?" titleId="leave-attempt" onClose={blocker.reset}>
        <p>{hasPending ? "Có đáp án đang được lưu." : "Có đáp án chưa được lưu."} Khi mở lại, hệ thống sẽ hiển thị đáp án đã lưu trên máy chủ.</p>
        <div className="form-footer">
          <button className="button secondary" onClick={blocker.reset}>Ở lại</button>
          <button className="button primary" onClick={blocker.proceed}>Rời lượt làm</button>
        </div>
      </Modal>}
    </>
  );
}
