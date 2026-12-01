import { Link, useLocation, useSearchParams } from "react-router";
import type { Page, QuizSummary } from "../../lib/api";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Pagination from "../sharedcomponents/Pagination";

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" });

export default function QuizzesMain() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const { data, error, loading, retry } = useApiData<Page<QuizSummary>>(`/quizzes?page=${page}&pageSize=20`);

  return (
    <>
      <header className="page-header">
        <div><h1>Đề nháp</h1><p>Soạn đề kiểm tra và tiếp tục chỉnh sửa các đề đã lưu.</p></div>
        {data?.totalItems !== 0 && <Link to="new" className="button primary"><Icon name="plus" /> Tạo đề nháp</Link>}
      </header>
      {state?.notice && <p className="feedback success" role="status"><Icon name="check" /> {state.notice}</p>}
      <div className="panel list-panel">
        {loading && <Loading />}
        {error != null && <LoadError error={error} retry={retry} />}
        {data && (data.totalItems === 0 ? (
          <EmptyState icon="folder" title="Bạn chưa có đề nháp" description="Tạo một đề nháp để chọn và sắp xếp câu hỏi.">
            <Link to="new" className="button primary"><Icon name="plus" /> Tạo đề nháp đầu tiên</Link>
          </EmptyState>
        ) : (
          <>
            <div className="list-heading"><h2>Danh sách đề nháp</h2><span>{data.totalItems} đề nháp</span></div>
            <ul className="item-list">
              {data.items.map((quiz) => (
                <li key={quiz.id} className="list-row quiz-row">
                  <div className="quiz-identity">
                    <span className="feature-icon"><Icon name="folder" /></span>
                    <div>
                      <Link className="text-link" to={`${quiz.id}/edit`}>{quiz.title}</Link>
                      {quiz.questionCount != null && <p>{quiz.questionCount} câu hỏi</p>}
                    </div>
                  </div>
                  <span className="badge draft">{quiz.status === "Draft" ? "Bản nháp" : quiz.status}</span>
                  {quiz.updatedAt && <time dateTime={quiz.updatedAt}>{dateFormat.format(new Date(quiz.updatedAt))}</time>}
                </li>
              ))}
            </ul>
            <Pagination data={data} changePage={(value) => setParams({ page: String(value) })} />
          </>
        ))}
      </div>
    </>
  );
}
