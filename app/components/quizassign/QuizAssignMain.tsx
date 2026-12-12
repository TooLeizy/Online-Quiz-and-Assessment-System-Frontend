import { useState } from "react";
import { Link, useParams } from "react-router";
import { ApiError, api, json, messageFor } from "../../lib/api";
import { localDate, retryLoad, type ClassInfo, type PublishedAssignment, type QuizWithSettings } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { teacherResultsUrl } from "../../lib/sprint3";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";

export default function QuizAssignMain() {
  const { quizId } = useParams();
  const path = `/quizzes/${encodeURIComponent(quizId ?? "")}`;
  const settingsTo = `/teacher/quizzes/${quizId}/settings`;
  const quiz = useApiData<QuizWithSettings>(path);
  const classes = useApiData<ClassInfo[]>("/classes");

  return (
    <>
      <Link className="back-link" to={settingsTo}><Icon name="back" /> Cài đặt thời gian</Link>
      <header className="page-header"><div><h1>Giao đề cho lớp</h1>{quiz.data && <p>{quiz.data.title}</p>}</div></header>
      {(quiz.loading || classes.loading) && <Loading />}
      {quiz.error != null && <LoadError error={quiz.error} retry={retryLoad(quiz.error, quiz.retry)} />}
      {classes.error != null && <LoadError error={classes.error} retry={retryLoad(classes.error, classes.retry)} />}
      {quiz.data && classes.data && <AssignForm key={path} quiz={quiz.data} classes={classes.data} path={path} />}
    </>
  );
}

function AssignForm({ quiz, classes, path }: { quiz: QuizWithSettings; classes: ClassInfo[]; path: string }) {
  const [classId, setClassId] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const [result, setResult] = useState<PublishedAssignment>();
  const selected = classes.find((item) => String(item.id) === classId);
  const deadline = quiz.submissionDeadlineUtc;
  const validSchedule = quiz.timeLimitMinutes && deadline && new Date(deadline).getTime() > Date.now();

  async function publish() {
    if (pending || !selected) return;
    setPending(true);
    setIssue("");
    try {
      setResult(await api<PublishedAssignment>(`${path}/assignments`, json("POST", { classId: selected.id })));
    } catch (error) {
      const unknown = error instanceof ApiError && (error.status === 0 || error.status >= 500);
      setUncertain(unknown);
      setIssue(unknown ? "Chưa xác nhận được kết quả giao đề. Hãy kiểm tra bài được giao trước khi gửi lại." : messageFor(error));
    } finally {
      setConfirm(false);
      setPending(false);
    }
  }

  return (
    <section className="panel editor-panel form-stack">
      {result ? <>
        <h2>Đã giao đề</h2>
        <div className="feedback success" role="status">
          {result.title} · {classes.find((item) => item.id === result.classId)?.name} · {result.recipientCount} học sinh
        </div>
        <p>Hạn nộp lúc {localDate(result.submissionDeadlineUtc)}.</p>
        <div className="form-footer">
          <Link className="button secondary" to="/teacher/quizzes">Về danh sách đề nháp</Link>
          <button type="button" className="button secondary" onClick={() => { setResult(undefined); setClassId(""); }}>Giao cho lớp khác</button>
          <Link className="button primary" to={teacherResultsUrl(result.id)}
            state={{ title: result.title, className: classes.find((item) => item.id === result.classId)?.name }}>Xem kết quả</Link>
        </div>
      </> : <>
        {!validSchedule && <p className="feedback error" role="alert">Lưu thời lượng và hạn nộp còn hiệu lực trước khi giao đề.</p>}
        {classes.length === 0 ? <div className="form-stack">
          <p>Bạn chưa có lớp để giao đề.</p>
          <Link className="button secondary sprint-fit" to={`/teacher/classes?assignQuiz=${quiz.id}`}>Tạo lớp</Link>
        </div> : <>
          <label className="field">Lớp nhận đề
            <select value={classId} onChange={(event) => setClassId(event.target.value)} disabled={pending || uncertain}>
              <option value="">Chọn lớp</option>
              {classes.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
            </select>
          </label>
          {validSchedule && <p className="field-help">{quiz.timeLimitMinutes} phút mỗi lượt · Hạn nộp {localDate(deadline)}</p>}
          {issue && <p className="feedback error" role="alert">{issue}</p>}
          <div className="form-footer">
            <button className="button primary" type="button" disabled={!selected || !validSchedule || pending || uncertain}
              onClick={() => setConfirm(true)}>Giao đề</button>
          </div>
        </>}
      </>}
      {confirm && selected && deadline && <Modal title="Xác nhận giao đề" titleId="publish-quiz" onClose={() => !pending && setConfirm(false)}>
        <dl className="sprint-details">
          <dt>Đề kiểm tra</dt><dd>{quiz.title}</dd>
          <dt>Lớp nhận</dt><dd>{selected.name}</dd>
          <dt>Thời lượng</dt><dd>{quiz.timeLimitMinutes} phút</dd>
          <dt>Hạn nộp</dt><dd>{localDate(deadline)}</dd>
        </dl>
        <p>Nội dung đề và danh sách học sinh nhận đề được chốt khi giao. Học sinh được thêm sau sẽ nhận các lần giao tiếp theo.</p>
        <div className="form-footer">
          <button className="button secondary" disabled={pending} onClick={() => setConfirm(false)}>Quay lại</button>
          <button className="button primary" disabled={pending} onClick={publish}>{pending ? "Đang giao…" : "Xác nhận giao"}</button>
        </div>
      </Modal>}
    </section>
  );
}
