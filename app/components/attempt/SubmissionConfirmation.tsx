import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { localDate } from "../../lib/sprint2";
import { studentResultUrl, type SubmissionReceipt } from "../../lib/sprint3";

export default function SubmissionConfirmation({ assignmentId, receipt, pending, issue, recover }: {
  assignmentId: number;
  receipt?: SubmissionReceipt;
  pending: boolean;
  issue: string;
  recover: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  return (
    <section className="panel editor-panel form-stack">
      <h2 ref={heading} tabIndex={-1}>Đã nộp bài</h2>
      {receipt ? <dl className="sprint-details">
        <dt>Mã bài nộp</dt><dd>#{receipt.submissionId}</dd>
        <dt>Thời điểm nộp</dt>
        <dd><time dateTime={receipt.submittedAtUtc}>{localDate(receipt.submittedAtUtc)}</time> ({Intl.DateTimeFormat().resolvedOptions().timeZone})</dd>
      </dl> : <button className="button secondary sprint-fit" type="button" disabled={pending} onClick={recover}>
        {pending ? "Đang lấy biên nhận…" : "Xem mã và giờ nộp"}
      </button>}
      {issue && <p className="feedback error" role="alert">{issue}</p>}
      <div className="form-footer">
        <Link className="button secondary" to="/student/assignments">Về Bài được giao</Link>
        <Link className="button primary" to={studentResultUrl(assignmentId)}>Xem kết quả</Link>
      </div>
    </section>
  );
}
