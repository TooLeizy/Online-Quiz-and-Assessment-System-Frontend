import { useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { api, json } from "../../lib/api";
import { actionMessage, retryLoad, type ClassInfo, type ClassStudent } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import ImportStudentsDialog from "./ImportStudentsDialog";

export default function ClassStudentsMain() {
  const { classId } = useParams();
  const path = `/classes/${encodeURIComponent(classId ?? "")}/students`;
  const classes = useApiData<ClassInfo[]>("/classes");
  const classInfo = classes.data?.find((item) => String(item.id) === classId);

  return (
    <>
      <Link className="back-link" to="/teacher/classes"><Icon name="back" /> Lớp học</Link>
      <header className="page-header"><h1>{classInfo?.name ?? "Danh sách học sinh"}</h1></header>
      {classes.loading && <Loading />}
      {classes.error != null && <LoadError error={classes.error} retry={retryLoad(classes.error, classes.retry)} />}
      {classes.data && !classInfo && <p className="feedback error" role="alert">Lớp học không khả dụng.</p>}
      {classInfo && <Roster key={path} path={path} />}
    </>
  );
}

function Roster({ path }: { path: string }) {
  const input = useRef<HTMLInputElement>(null);
  const roster = useApiData<ClassStudent[]>(path);
  const [code, setCode] = useState("");
  const [issue, setIssue] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const students = roster.data;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !students) return;
    setNotice("");
    if (!code.trim()) {
      setIssue("Nhập mã học sinh.");
      input.current?.focus();
      return;
    }
    setIssue("");
    setPending(true);
    try {
      const student = await api<ClassStudent>(path, json("POST", { studentCode: code.trim() }));
      roster.retry();
      setCode("");
      setNotice(`Đã thêm ${student.fullName}.`);
    } catch (error) {
      setIssue(actionMessage(error, "studentCode"));
    } finally {
      setPending(false);
      input.current?.focus();
    }
  }

  return (
    <>
      <form className="panel editor-panel form-stack sprint-panel" onSubmit={submit} noValidate>
        <label className="field">Mã học sinh
          <input ref={input} value={code} onChange={(event) => setCode(event.target.value)}
            required placeholder="Nhập mã học sinh" readOnly={pending} aria-invalid={Boolean(issue)}
            aria-describedby={issue ? "student-code-error" : undefined} />
          {issue && <span className="field-error" id="student-code-error" role="alert">{issue}</span>}
        </label>
        <footer className="form-footer">
          <button className="button secondary" type="button" disabled={pending}
            onClick={() => setImportOpen(true)}>Nhập từ Excel</button>
          <button className="button primary" disabled={pending || !students}>
            {pending ? "Đang thêm…" : "Thêm học sinh"}
          </button>
        </footer>
      </form>
      {notice && <p className="feedback success" role="status">{notice}</p>}
      {roster.loading && <Loading />}
      {roster.error != null && <LoadError error={roster.error} retry={retryLoad(roster.error, roster.retry)} />}
      {students && <section className="panel list-panel" aria-label="Danh sách học sinh">
        <div className="list-heading"><h2>Danh sách học sinh</h2><span>{students.length} học sinh</span></div>
        {students.length === 0
          ? <EmptyState icon="users" title="Lớp chưa có học sinh" description="Thêm bằng mã học sinh hoặc nhập từ Excel." />
          : <ul className="item-list">{students.map((student) => (
            <li className="list-row sprint-list-row" key={student.studentCode}>
              <strong>{student.fullName}</strong><span className="badge">{student.studentCode}</span>
            </li>
          ))}</ul>}
      </section>}
      {importOpen && <ImportStudentsDialog path={`${path}/import`} onClose={() => setImportOpen(false)}
        onImported={() => {
          setNotice("");
          roster.retry();
        }} />}
    </>
  );
}
