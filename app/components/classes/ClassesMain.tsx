import { useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { api, json } from "../../lib/api";
import { actionMessage, retryLoad, type ClassInfo } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";

export default function ClassesMain() {
  const { data, loading, error, retry } = useApiData<ClassInfo[]>("/classes");
  const [params] = useSearchParams();
  const quizId = params.get("assignQuiz");
  const returnTo = quizId && /^\d+$/.test(quizId) ? `/teacher/quizzes/${quizId}/assign` : null;
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [issue, setIssue] = useState("");
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState<ClassInfo>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setCreated(undefined);
    if (!name.trim()) {
      setIssue("Class name is required");
      input.current?.focus();
      return;
    }
    setIssue("");
    setPending(true);
    try {
      setCreated(await api<ClassInfo>("/classes", json("POST", { name: name.trim() })));
      setName("");
      retry();
    } catch (error) {
      setIssue(actionMessage(error, "name"));
      input.current?.focus();
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {returnTo && <Link className="back-link" to={returnTo}><Icon name="back" /> Quay lại giao đề</Link>}
      <header className="page-header"><div><h1>Lớp học</h1><p>Tạo lớp và quản lý danh sách học sinh.</p></div></header>
      <form className="panel editor-panel form-stack sprint-panel" onSubmit={submit} noValidate>
        <label className="field">Tên lớp
          <input ref={input} value={name} onChange={(event) => setName(event.target.value)} maxLength={150}
            required placeholder="Nhập tên lớp" readOnly={pending} aria-invalid={Boolean(issue)}
            aria-describedby={issue ? "class-name-error" : undefined} />
          {issue && <span className="field-error" id="class-name-error" role="alert">{issue}</span>}
        </label>
        <footer className="form-footer">
          <button className="button primary" disabled={pending}>{pending ? "Đang tạo…" : "Tạo lớp"}</button>
        </footer>
      </form>
      {created && <div className="feedback success" role="status">
        Đã tạo lớp {created.name}.
        {returnTo && <Link className="text-link" to={returnTo}>Chọn lớp để giao đề</Link>}
      </div>}
      <section className="panel list-panel" aria-label="Danh sách lớp">
        {loading && <Loading />}
        {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
        {data?.length === 0 && <EmptyState icon="users" title="Bạn chưa có lớp học" description="Tạo lớp để thêm học sinh và giao đề." />}
        {!!data?.length && <>
          <div className="list-heading"><h2>Danh sách lớp</h2><span>{data.length} lớp</span></div>
          <ul className="item-list">{data.map((item) => (
            <li className="list-row sprint-list-row" key={item.id}>
              <strong>{item.name}</strong>
              <Link className="button secondary" to={String(item.id)} aria-label={`Mở lớp ${item.name}`}>Mở lớp</Link>
            </li>
          ))}</ul>
        </>}
      </section>
    </>
  );
}
