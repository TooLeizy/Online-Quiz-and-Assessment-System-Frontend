import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, api, messageFor } from "../../lib/api";
import { localDate, retryLoad, type Assignment, type Attempt } from "../../lib/sprint2";
import { useApiData } from "../../lib/use-api-data";
import { studentResultUrl } from "../../lib/sprint3";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Modal from "../sharedcomponents/Modal";

const statusLabels = { NotStarted: "Chưa bắt đầu", InProgress: "Đang làm", Expired: "Đã hết giờ", Submitted: "Đã nộp" };
const attemptUrl = (id: number) => `/student/assignments/${id}/attempt`;

export default function AssignmentsMain() {
  const { data, loading, error, retry } = useApiData<Assignment[]>("/student/assignments", true);
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Assignment>();
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState("");

  async function start() {
    if (!selected || pending) return;
    setPending(true);
    setIssue("");
    try {
      const attempt = await api<Attempt>(attemptUrl(selected.id), { method: "POST" });
      navigate(attemptUrl(selected.id), { state: { attempt, receivedAt: performance.now() } });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setIssue("Bài kiểm tra đã hết hạn.");
        retry();
      } else {
        setIssue(messageFor(error));
      }
    } finally {
      setSelected(undefined);
      setPending(false);
    }
  }

  return (
    <>
      <header className="page-header"><div><h1>Bài được giao</h1><p>Xem bài kiểm tra, hạn nộp và tiếp tục lượt làm.</p></div></header>
      {issue && <p className="feedback error" role="alert">{issue}</p>}
      {loading && <Loading />}
      {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
      {data?.length === 0 && <section className="panel">
        <EmptyState icon="bank" title="Bạn chưa được giao bài kiểm tra nào" description="Bài kiểm tra được giao sẽ xuất hiện tại đây." />
      </section>}
      {!!data?.length && <ul className="assignment-grid item-list">{data.map((item) => (
        <li className="panel editor-panel form-stack" key={item.id}>
          <span className="badge">{statusLabels[item.status]}</span>
          <h2>{item.title}</h2>
          <p className="field-help">Hạn nộp <time dateTime={item.submissionDeadlineUtc}>{localDate(item.submissionDeadlineUtc)}</time></p>
          {item.status === "NotStarted" && <button type="button" className="button primary sprint-fit" onClick={() => {
            setIssue("");
            setSelected(item);
          }}>Bắt đầu</button>}
          {item.status === "InProgress" && <Link className="button primary sprint-fit" to={attemptUrl(item.id)}>Tiếp tục</Link>}
          {item.status === "Submitted" && <Link className="button primary sprint-fit" to={studentResultUrl(item.id)}>Xem kết quả</Link>}
        </li>
      ))}</ul>}
      {selected && <Modal title="Bắt đầu làm bài?" titleId="start-attempt" onClose={() => !pending && setSelected(undefined)}>
        <p><strong>{selected.title}</strong></p>
        <p>Hạn nộp lúc {localDate(selected.submissionDeadlineUtc)}. Thời gian làm bài được tính ngay khi bắt đầu.</p>
        <div className="form-footer">
          <button className="button secondary" disabled={pending} onClick={() => setSelected(undefined)}>Quay lại</button>
          <button className="button primary" disabled={pending} onClick={start}>{pending ? "Đang mở…" : "Xác nhận bắt đầu"}</button>
        </div>
      </Modal>}
    </>
  );
}
