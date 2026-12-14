import { useRef, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { ApiError, api, messageFor } from "../../lib/api";
import { localDate, retryLoad } from "../../lib/sprint2";
import { scoreText, type ScoreRelease, type TeacherResults } from "../../lib/sprint3";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";
import { historyScroll } from "../assignmenthistory/AssignmentHistoryMain";
import AssignmentAnalyticsPanel from "./AssignmentAnalyticsPanel";

export default function TeacherResultsMain() {
  const { assignmentId } = useParams();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const requestedTab = params.get("tab");
  const tab = requestedTab === "overview" || requestedTab === "questions" ? requestedTab : "scores";
  const id = assignmentId ?? "";

  return <>
    <Link className="back-link" to={{ pathname: "/teacher/assignments", search: state?.historySearch ?? "?page=1&pageSize=20" }}
      state={{ scrollY: historyScroll(state?.historyKey) }}><Icon name="back" /> Lịch sử giao đề</Link>
    <header className="page-header"><div>
      <h1>{state?.title ? `Kết quả · ${state.title}` : `Kết quả lần giao #${id}`}</h1>
      {state?.className && <p>{state.className} · Lần giao #{id}</p>}
    </div></header>
    <nav className="result-tabs" aria-label="Nội dung kết quả">
      {([["scores", "Bảng điểm"], ["overview", "Tổng quan"], ["questions", "Theo câu hỏi"]] as const).map(([value, label]) => (
        <Link key={value} className="button secondary" to={{ search: value === "scores" ? "" : `?tab=${value}` }}
          state={state} aria-current={tab === value ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
    {tab === "scores" ? <ResultsPage key={id} assignmentId={id} title={state?.title} className={state?.className} />
      : <AssignmentAnalyticsPanel key={id} assignmentId={id} tab={tab} />}
  </>;
}

function ResultsPage({ assignmentId, title, className }: { assignmentId: string; title?: string; className?: string }) {
  const path = `/assignments/${encodeURIComponent(assignmentId)}/results`;
  const { data, error, loading, retry } = useApiData<TeacherResults>(path, true);
  const [releasedAt, setReleasedAt] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const [issue, setIssue] = useState("");
  const released = releasedAt ?? data?.scoresReleasedAtUtc;

  async function reconcile() {
    try {
      const fresh = await api<TeacherResults>(path);
      if (fresh.scoresReleasedAtUtc) setReleasedAt(fresh.scoresReleasedAtUtc);
      setUncertain(false);
      setIssue(fresh.scoresReleasedAtUtc ? "" : "Điểm chưa được công bố. Bạn có thể thử lại.");
      retry();
    } catch {
      setUncertain(true);
      setIssue("Chưa xác định được trạng thái công bố.");
      retry();
    }
  }

  async function updateRelease(publish: boolean) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setIssue("");
    try {
      if (publish) {
        const result = await api<ScoreRelease>(`${path}/release`, { method: "PUT" });
        setReleasedAt(result.scoresReleasedAtUtc);
        retry();
      } else {
        await reconcile();
      }
    } catch (error) {
      if (!(error instanceof ApiError) || error.status === 0 || error.status >= 500) await reconcile();
      else {
        setIssue(messageFor(error));
        if ([403, 404].includes(error.status)) retry();
      }
    } finally {
      setConfirm(false);
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <>
    {loading && <Loading />}
    {error instanceof ApiError && error.status === 404
      ? <p className="feedback error" role="alert">Không tìm thấy kết quả hoặc bạn không có quyền xem.</p>
      : error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
    {issue && !released && <div className="feedback error" role="alert">{issue}
      {uncertain && <button className="button secondary" type="button" disabled={busy} onClick={() => updateRelease(false)}>Kiểm tra lại</button>}
    </div>}
    {data && <section className="panel list-panel" aria-label="Bảng điểm">
      <div className="list-heading results-heading">
        <div><h2>Bảng điểm</h2><p>{data.submittedCount} / {data.assignedCount} học sinh đã nộp</p></div>
        {released ? <span className="badge">Đã công bố lúc {localDate(released)}</span>
          : <button className="button primary" type="button" disabled={busy || uncertain} onClick={() => setConfirm(true)}>Công bố điểm</button>}
      </div>
      {data.students.length === 0 ? <p className="editor-panel">Chưa có học sinh trong lần giao này.</p>
        : <ul className="item-list">{data.students.map((student) => <li className="list-row result-row" key={student.studentId}>
          <strong>{student.fullName}</strong>
          <span className={`badge ${student.score === null ? "draft" : ""}`}>{student.score === null ? "Chưa nộp" : "Đã nộp"}</span>
          <span>{student.score !== null && student.maxScore !== null ? scoreText(student.score, student.maxScore) : "—"}</span>
        </li>)}</ul>}
    </section>}
    {confirm && data && <Modal title="Công bố điểm?" titleId="release-scores" onClose={() => !inFlight.current && setConfirm(false)}>
      <p>{title ?? `Lần giao #${assignmentId}`}{className ? ` · ${className}` : ""}</p>
      <p>{data.submittedCount} / {data.assignedCount} học sinh đã nộp. Sau khi công bố, mỗi học sinh có thể xem điểm của mình khi bài đã được chấm.</p>
      <div className="form-footer">
        <button className="button secondary" type="button" data-modal-initial-focus disabled={busy} onClick={() => setConfirm(false)}>Quay lại</button>
        <button className="button primary" type="button" disabled={busy} onClick={() => updateRelease(true)}>{busy ? "Đang xử lý…" : "Xác nhận công bố"}</button>
      </div>
    </Modal>}
  </>;
}
