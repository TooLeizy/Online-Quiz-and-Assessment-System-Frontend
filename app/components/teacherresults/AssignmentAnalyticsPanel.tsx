import { ApiError } from "../../lib/api";
import { retryLoad } from "../../lib/sprint2";
import type { AssignmentAnalytics } from "../../lib/sprint4";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";

const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });

export default function AssignmentAnalyticsPanel({ assignmentId, tab }: {
  assignmentId: string;
  tab: "overview" | "questions";
}) {
  const { data, error, loading, retry } = useApiData<AssignmentAnalytics>(
    `/assignments/${encodeURIComponent(assignmentId)}/analytics`, true,
  );

  if (loading) return <Loading />;
  if (error instanceof ApiError && error.status === 404) {
    return <p className="feedback error" role="alert">Không tìm thấy lần giao hoặc bạn không có quyền xem.</p>;
  }
  if (error != null) return <LoadError error={error} retry={retryLoad(error, retry)} />;
  if (!data) return null;

  if (tab === "questions") return <section className="panel list-panel" aria-label="Tỷ lệ trả lời đúng theo câu">
    <div className="list-heading"><h2>Tỷ lệ trả lời đúng theo câu</h2><span>{data.submissionCount} bài đã nộp</span></div>
    {data.submissionCount === 0 && <p className="editor-panel">Chưa có dữ liệu để tính tỷ lệ trả lời đúng.</p>}
    {data.questions.length === 0 && data.submissionCount > 0 && <p className="editor-panel">Đề kiểm tra này chưa có câu hỏi.</p>}
    <ol className="item-list">{[...data.questions].sort((a, b) => a.position - b.position).map((question) => {
      const rate = question.correctResponsePercentage;
      return <li className="list-row analytics-question-row" key={question.questionId}>
        <div><strong>Câu {question.position}</strong><p>{question.text}</p></div>
        <div className="analytics-rate">
          <div><span>Đúng {question.correctCount} trên {data.submissionCount} bài</span>
            <strong>{rate === null ? "—" : `${number.format(rate)}%`}</strong></div>
          {rate !== null && <span className="analytics-track" aria-hidden="true"><span style={{ width: `${rate}%` }} /></span>}
        </div>
      </li>;
    })}</ol>
  </section>;

  const distribution = [...data.scoreDistribution].sort((a, b) => a.score - b.score);
  const largestCount = Math.max(1, ...distribution.map(({ count }) => count));

  return <div className="form-stack">
    <dl className="analytics-summary">
      <div className="panel editor-panel"><dt>Bài đã nộp</dt><dd className="result-score">{data.submissionCount}</dd></div>
      <div className="panel editor-panel"><dt>Điểm trung bình</dt>
        <dd className="result-score">{data.averageScore === null ? "—" : number.format(data.averageScore)}</dd></div>
    </dl>
    {data.submissionCount === 0 && <p className="panel editor-panel">Chưa có điểm để tổng hợp.</p>}
    {distribution.length > 0 && <section className="panel list-panel" aria-label="Phân bố điểm">
      <div className="list-heading"><h2>Phân bố điểm</h2></div>
      <ul className="item-list">{distribution.map(({ score, count }) => <li className="list-row analytics-score-row" key={score}>
        <span>Điểm {number.format(score)}</span>
        <span className="analytics-track" aria-hidden="true"><span style={{ width: `${count / largestCount * 100}%` }} /></span>
        <strong>{count} bài</strong>
      </li>)}</ul>
    </section>}
  </div>;
}
