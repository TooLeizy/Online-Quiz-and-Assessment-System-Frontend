import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useBeforeUnload, useBlocker, useLocation, useNavigationType, useParams } from "react-router";
import { ApiError, api, messageFor, questionLabels } from "../../lib/api";
import { retryLoad, type Attempt } from "../../lib/sprint2";
import type { SubmissionReceipt } from "../../lib/sprint3";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";
import SubmissionConfirmation from "./SubmissionConfirmation";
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
  const [submitted, setSubmitted] = useState(attempt.status === "Submitted");
  const [receipt, setReceipt] = useState<SubmissionReceipt>();
  const [confirm, setConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const [submitIssue, setSubmitIssue] = useState("");
  const [conflicted, setConflicted] = useState(false);
  const [syncIssue, setSyncIssue] = useState("");
  const [timing, setTiming] = useState({ attempt, receivedAt });
  const end = timing.receivedAt + (Date.parse(timing.attempt.expiresAtUtc) - Date.parse(timing.attempt.serverTimeUtc));
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  const expired = expiredOnServer || seconds === 0;
  const displayTime = expired ? "00:00" : `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);

  async function syncAttempt() {
    setConflicted(true);
    setSyncIssue("");
    try {
      const fresh = await api<Attempt>(path);
      setTiming({ attempt: fresh, receivedAt: performance.now() });
      setSubmitted(fresh.status === "Submitted");
      setExpiredOnServer(fresh.status === "Expired");
      if (fresh.status === "InProgress") setSyncIssue("Tải lại trang để đồng bộ lượt làm trước khi tiếp tục.");
    } catch (error) {
      setSyncIssue(messageFor(error));
    }
  }

  const { answers, change, hasUnsaved } = useAnswerSaves(path, attempt.questions,
    submitted || expiredOnServer || conflicted || sending || uncertain ? Number.NEGATIVE_INFINITY : end,
    syncAttempt,
  );

  const hasPending = Object.values(answers).some((answer) => answer.status === "saving");
  const failed = attempt.questions.filter((question) => answers[question.id].status === "error");
  const answered = attempt.questions.filter((question) => answers[question.id].optionIds.length > 0).length;
  const blanks = attempt.questions.length - answered;
  const readOnly = expired || conflicted || sending || uncertain;
  const shouldWarn = () => !submitted && (hasUnsaved() || sendingRef.current || uncertain);
  const blocker = useBlocker(shouldWarn);
  useBeforeUnload(useCallback((event) => {
    if (submitted || (!hasUnsaved() && !sendingRef.current && !uncertain)) return;
    event.preventDefault();
    event.returnValue = "";
  }, [hasUnsaved, submitted, uncertain]));

  async function submit() {
    if (sendingRef.current) return;
    if (!submitted && !uncertain) {
      if (hasUnsaved() || conflicted) return;
      if (expired || performance.now() >= end) {
        setExpiredOnServer(true);
        setSubmitIssue("Đã hết giờ nộp bài.");
        setConfirm(false);
        return;
      }
    }
    sendingRef.current = true;
    setSending(true);
    setSubmitIssue("");
    try {
      setReceipt(await api<SubmissionReceipt>(`${path}/submit`, { method: "POST" }));
      setSubmitted(true);
      setUncertain(false);
    } catch (error) {
      if (!submitted && error instanceof ApiError && error.status === 409) {
        setUncertain(false);
        setExpiredOnServer(true);
        setSubmitIssue("Đã hết giờ nộp bài.");
      } else {
        const ambiguous = !(error instanceof ApiError) || error.status === 0 || error.status >= 500;
        if (!submitted && ambiguous) setUncertain(true);
        setSubmitIssue(ambiguous ? "Chưa xác nhận được bài nộp. Thử lại để lấy xác nhận từ máy chủ." : messageFor(error));
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
      setConfirm(false);
    }
  }

  useEffect(() => {
    if (expired || submitted) return;
    const tick = () => setNow(performance.now());
    tick();
    const timer = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [expired, submitted]);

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

  if (submitted) return <>
    <header className="page-header"><h1>{attempt.title}</h1></header>
    <SubmissionConfirmation assignmentId={attempt.assignmentId} receipt={receipt} pending={sending} issue={submitIssue} recover={submit} />
  </>;

  return (
    <>
      <header className="page-header"><div><h1>{attempt.title}</h1></div></header>
      <div className="panel attempt-toolbar">
        <span>{review ? "Xem lại đáp án" : question ? `Câu ${index + 1} / ${attempt.questions.length}` : "Đề không có câu hỏi"}</span>
        <span className="attempt-time" role="timer" aria-label="Thời gian còn lại">{displayTime}</span>
      </div>
      {expired && !uncertain && !submitIssue && <p className="feedback error" role="alert">Đã hết giờ. Bạn có thể xem lại câu trả lời.</p>}
      {submitIssue && <p className="feedback error" role="alert">{submitIssue}</p>}
      {syncIssue && !expired && <div className="feedback error" role="alert">{syncIssue}
        <button className="button secondary" type="button" onClick={syncAttempt}>Kiểm tra lại</button>
      </div>}
      {review || !question ? <section className="panel editor-panel form-stack">
        <h2 ref={reviewHeading} tabIndex={-1}>Xem lại đáp án</h2>
        <p>{answered} / {attempt.questions.length} câu đã trả lời</p>
        <ul className="item-list review-grid">{attempt.questions.map((item, position) => {
          const saved = answers[item.id];
          return <li key={item.id}><button type="button" className="button secondary review-card" onClick={() => showQuestion(position)}>
            <strong>Câu {position + 1}</strong>
            <span>{saved.optionIds.length ? "Đã trả lời" : "Chưa trả lời"}</span>
            <small>{saved.status === "saved" ? "Đã lưu" : saved.status === "saving" ? "Đang lưu…" : "Chưa lưu"}</small>
          </button></li>;
        })}</ul>
        {hasPending && <p role="status">Đang lưu câu trả lời…</p>}
        {failed.length > 0 && <div className="feedback error" role="status">
          {failed.length} câu chưa lưu.
          <button className="button secondary" type="button" disabled={readOnly}
            onClick={() => failed.forEach((item) => change(item.id, answers[item.id].optionIds))}>Thử lưu lại</button>
        </div>}
        <footer className="form-footer submission-footer">
          {question && <button className="button secondary" type="button" disabled={sending} onClick={() => setReview(false)}>Tiếp tục làm bài</button>}
          <button className="button primary" type="button" disabled={sending || (!uncertain && (readOnly || hasPending || failed.length > 0))}
            onClick={() => {
              if (uncertain) void submit();
              else if (!hasUnsaved() && performance.now() < end) setConfirm(true);
            }}>{sending ? "Đang nộp…" : uncertain ? "Thử nộp lại" : "Nộp bài"}</button>
        </footer>
      </section> : question && answer ? <section className="panel editor-panel form-stack">
        <span className="badge">{questionLabels[question.type]}</span>
        <h2 id="attempt-question-text" ref={questionHeading} tabIndex={-1}>{question.text}</h2>
        <fieldset className="attempt-options" aria-labelledby="attempt-question-text" disabled={readOnly}>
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
          <button className="button secondary" type="button" disabled={readOnly || !answer.optionIds.length}
            onClick={() => change(question.id, [])}>Xóa câu trả lời</button>
          <span className={answer.status === "error" ? "field-error" : "field-help"} role="status">
            {answer.status === "saved" ? "Đã lưu" : answer.status === "saving" ? "Đang lưu…" : `Chưa lưu · ${answer.error}`}
          </span>
          {answer.status === "error" && !readOnly && <button className="button secondary" type="button"
            onClick={() => change(question.id, answer.optionIds)}>Thử lại</button>}
        </div>
        <footer className="form-footer">
          <button className="button secondary" type="button" disabled={index === 0} onClick={() => showQuestion(index - 1)}>Câu trước</button>
          <button className="button secondary" type="button" disabled={index === attempt.questions.length - 1} onClick={() => showQuestion(index + 1)}>Câu sau</button>
          <button className="button primary" type="button" onClick={() => setReview(true)}>Xem lại đáp án</button>
        </footer>
      </section> : <div className="panel editor-panel"><p>Đề kiểm tra này chưa có câu hỏi.</p></div>}
      {confirm && <Modal title="Xác nhận nộp bài" titleId="confirm-submit" onClose={() => !sendingRef.current && setConfirm(false)}>
        <p>Bạn đã trả lời {answered} câu và còn {blanks} câu bỏ trống. Sau khi nộp, bạn không thể sửa đáp án.</p>
        <div className="form-footer submission-dialog-actions">
          <button className="button secondary" type="button" data-modal-initial-focus disabled={sending} onClick={() => setConfirm(false)}>Quay lại</button>
          <button className="button primary" type="button" disabled={sending} onClick={submit}>{sending ? "Đang nộp…" : "Xác nhận nộp"}</button>
        </div>
      </Modal>}
      {blocker.state === "blocked" && <Modal title="Rời lượt làm?" titleId="leave-attempt" onClose={blocker.reset}>
        <p>{sending || uncertain ? "Chưa nhận được xác nhận nộp bài. Bạn có thể kiểm tra lại khi mở lượt làm."
          : hasPending ? "Có đáp án đang được lưu." : "Có đáp án chưa được lưu."}</p>
        <div className="form-footer">
          <button className="button secondary" onClick={blocker.reset}>Ở lại</button>
          <button className="button primary" onClick={blocker.proceed}>Rời lượt làm</button>
        </div>
      </Modal>}
    </>
  );
}
