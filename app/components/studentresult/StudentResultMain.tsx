import { Link, useParams } from "react-router";
import { retryLoad } from "../../lib/sprint2";
import { scoreText, type StudentResult } from "../../lib/sprint3";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";

export default function StudentResultMain() {
  const { assignmentId } = useParams();
  const { data, error, loading, retry } = useApiData<StudentResult>(
    `/student/assignments/${encodeURIComponent(assignmentId ?? "")}/result`, true,
  );

  return <>
    <Link className="back-link" to="/student/assignments"><Icon name="back" /> Bài được giao</Link>
    <header className="page-header"><h1>Kết quả bài kiểm tra</h1></header>
    {loading && <Loading />}
    {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
    {data && <section className="panel editor-panel form-stack">
      {data.status === "NotSubmitted" && <p>Bạn chưa nộp bài.</p>}
      {data.status === "PendingRelease" && <>
        <p>Đã nộp bài. Giáo viên chưa công bố điểm.</p>
        <button className="button secondary sprint-fit" type="button" onClick={retry}>Kiểm tra lại</button>
      </>}
      {data.status === "Released" && <>
        <h2>Điểm của bạn</h2>
        <p className="result-score">{scoreText(data.score, data.maxScore)}</p>
      </>}
    </section>}
  </>;
}
