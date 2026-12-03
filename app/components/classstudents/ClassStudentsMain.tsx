import { useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { api, json } from "../../lib/api";
import { actionMessage, retryLoad, type ClassInfo, type ClassStudent } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";

export default function ClassStudentsMain() {
  const { classId } = useParams();
  const path = `/classes/${encodeURIComponent(classId ?? "")}/students`;
  const classes = useApiData<ClassInfo[]>("/classes");
  const roster = useApiData<ClassStudent[]>(path);
  const classInfo = classes.data?.find((item) => String(item.id) === classId);

  return (
    <>
      <Link className="back-link" to="/teacher/classes"><Icon name="back" /> Lớp học</Link>
      <header className="page-header"><div><h1>{classInfo?.name ?? "Danh sách học sinh"}</h1><p>Thêm học sinh bằng mã sinh viên được cấp.</p></div></header>
      {(classes.loading || roster.loading) && <Loading />}
      {classes.error != null && <LoadError error={classes.error} retry={retryLoad(classes.error, classes.retry)} />}
      {roster.error != null && <LoadError error={roster.error} retry={retryLoad(roster.error, roster.retry)} />}
      {classInfo && roster.data && <Roster key={path} path={path} initial={roster.data} />}
    </>
  );
}

function Roster({ path, initial }: { path: string; initial: ClassStudent[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [added, setAdded] = useState<ClassStudent[]>([]);
  const [code, setCode] = useState("");
  const [issue, setIssue] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const students = [...initial, ...added];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setNotice("");
    if (!code.trim()) {
      setIssue("Nhập mã sinh viên.");
      input.current?.focus();
      return;
    }
    setIssue("");
    setPending(true);
    try {
      const student = await api<ClassStudent>(path, json("POST", { studentCode: code.trim() }));
      setAdded((current) => [...current, student]);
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
        <label className="field">Mã sinh viên
          <input ref={input} value={code} onChange={(event) => setCode(event.target.value)}
            required placeholder="Nhập mã sinh viên" readOnly={pending} aria-invalid={Boolean(issue)}
            aria-describedby={issue ? "student-code-error" : undefined} />
          {issue && <span className="field-error" id="student-code-error" role="alert">{issue}</span>}
        </label>
        <footer className="form-footer"><button className="button primary" disabled={pending}>
          {pending ? "Đang thêm…" : "Thêm học sinh"}
        </button></footer>
      </form>
      {notice && <p className="feedback success" role="status">{notice}</p>}
      <section className="panel list-panel" aria-label="Danh sách học sinh">
        <div className="list-heading"><h2>Danh sách học sinh</h2><span>{students.length} học sinh</span></div>
        {students.length === 0
          ? <EmptyState icon="users" title="Lớp chưa có học sinh" description="Nhập mã sinh viên để thêm học sinh vào lớp." />
          : <ul className="item-list">{students.map((student) => (
            <li className="list-row sprint-list-row" key={student.studentCode}>
              <strong>{student.fullName}</strong><span className="badge">{student.studentCode}</span>
            </li>
          ))}</ul>}
      </section>
    </>
  );
}
