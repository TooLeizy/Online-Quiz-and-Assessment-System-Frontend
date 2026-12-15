import { useLayoutEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import type { Page } from "../../lib/api";
import { localDate, retryLoad } from "../../lib/sprint2";
import { teacherResultsUrl, type AssignmentHistoryItem } from "../../lib/sprint3";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Pagination from "../sharedcomponents/Pagination";

const scrollByLocation = new Map<string, number>();

function positiveInteger(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export default function AssignmentHistoryMain() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const page = positiveInteger(params.get("page"), 1);
  const pageSize = Math.min(100, positiveInteger(params.get("pageSize"), 20));
  const { data, error, loading, retry } = useApiData<Page<AssignmentHistoryItem>>(
    `/assignments?page=${page}&pageSize=${pageSize}`,
  );

  useLayoutEffect(() => {
    if (!data) return;
    const y = location.state?.scrollY ?? scrollByLocation.get(location.key);
    if (typeof y === "number") window.scrollTo(0, y);
  }, [data, location.key, location.state]);

  return <>
    <header className="page-header"><div><h1>Lịch sử giao đề</h1><p>Xem từng lần giao và trạng thái công bố điểm.</p></div></header>
    {loading && <Loading />}
    {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
    {data && <section className="panel list-panel" aria-label="Các lần giao đề">
      {data.totalItems === 0 ? <EmptyState icon="folder" title="Bạn chưa giao đề nào" description="Mở đề nháp để giao cho một lớp.">
        <Link className="button primary" to="/teacher/quizzes">Đề nháp</Link>
      </EmptyState> : <>
        <div className="list-heading"><h2>Các lần giao đề</h2><span>{data.totalItems} lần giao</span></div>
        <ul className="item-list">{data.items.map((item) => <li className="list-row history-row" key={item.assignmentId}>
          <div><strong>{item.title}</strong><p className="field-help">{item.className} · Lần giao #{item.assignmentId}</p></div>
          <div className="field-help">
            <p>Đã giao <time dateTime={item.publishedAtUtc}>{localDate(item.publishedAtUtc)}</time></p>
            <p>Hạn nộp <time dateTime={item.submissionDeadlineUtc}>{localDate(item.submissionDeadlineUtc)}</time></p>
          </div>
          <span className={`badge ${item.scoresReleasedAtUtc ? "" : "draft"}`}>{item.scoresReleasedAtUtc ? "Đã công bố" : "Chưa công bố"}</span>
          <Link className="button secondary" to={teacherResultsUrl(item.assignmentId)}
            state={{ title: item.title, className: item.className, historySearch: `?page=${page}&pageSize=${pageSize}`, historyKey: location.key }}
            onClick={() => scrollByLocation.set(location.key, window.scrollY)}
            aria-label={`Xem kết quả lần giao ${item.assignmentId}`}>Xem kết quả</Link>
        </li>)}</ul>
        <Pagination data={data} changePage={(next) => setParams({ page: String(next), pageSize: String(pageSize) })} />
      </>}
    </section>}
  </>;
}

export function historyScroll(key: string | undefined) {
  return key ? scrollByLocation.get(key) : undefined;
}
