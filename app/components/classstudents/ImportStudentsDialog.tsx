import { useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { actionMessage } from "../../lib/sprint2";
import type { StudentImportResult } from "../../lib/sprint-extra";
import Modal from "../sharedcomponents/Modal";

const maxFileBytes = 5 * 1024 * 1024;
const statusLabels = { Added: "Đã thêm", Skipped: "Bỏ qua", Error: "Lỗi" };

export default function ImportStudentsDialog({ path, onClose, onImported }: {
  path: string;
  onClose: () => void;
  onImported: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState("");
  const [result, setResult] = useState<StudentImportResult>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || result) return;
    if (!file || !/\.xlsx$/i.test(file.name) || file.size === 0 || file.size > maxFileBytes) {
      setIssue("Chọn tệp .xlsx có dữ liệu và dung lượng tối đa 5 MB.");
      return;
    }

    const body = new FormData();
    body.append("file", file);
    setIssue("");
    setPending(true);
    try {
      setResult(await api<StudentImportResult>(path, { method: "POST", body }));
      onImported();
    } catch (error) {
      setIssue(actionMessage(error, "file"));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title="Nhập học sinh từ Excel" titleId="student-import-title" onClose={onClose} closeDisabled={pending}>
      <form className="form-stack" onSubmit={submit}>
        <label className="field">Tệp Excel
          <input type="file" accept=".xlsx" disabled={pending} data-modal-initial-focus
            aria-describedby={issue ? "student-import-hint student-import-error" : "student-import-hint"}
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setIssue("");
              setResult(undefined);
            }} />
        </label>
        <p id="student-import-hint">Dùng trang tính đầu tiên với tiêu đề cột <code>studentCode</code> ở dòng 1.
          Mỗi dòng nhập một mã học sinh. Tối đa 500 dòng dữ liệu và 5 MB.</p>
        {issue && <p className="feedback error" id="student-import-error" role="alert">{issue}</p>}
        <footer className="form-footer">
          <button className="button primary" disabled={!file || pending || Boolean(result)}>
            {pending ? "Đang nhập…" : "Nhập học sinh"}
          </button>
        </footer>
      </form>
      {result && <section aria-labelledby="student-import-result">
        <h3 id="student-import-result">Kết quả nhập</h3>
        <p role="status">Đã thêm {result.addedCount} · Bỏ qua {result.skippedCount} · Lỗi {result.errorCount}</p>
        {result.rows.length > 0 && <ul className="item-list">{result.rows.map((row) => (
          <li className="list-row sprint-list-row" key={row.rowNumber}>
            <div>
              <strong>Dòng {row.rowNumber} · {row.studentCode || "Mã trống"}</strong>
              {row.message && <p>{row.message}</p>}
            </div>
            <span className="badge">{statusLabels[row.status]}</span>
          </li>
        ))}</ul>}
      </section>}
    </Modal>
  );
}
