import { Link, useLocation, useSearchParams } from "react-router";
import { questionLabels, type Page, type Question } from "../../lib/api";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Pagination from "../sharedcomponents/Pagination";

export default function QuestionsMain() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const { data, error, loading, retry } = useApiData<Page<Question>>(`/questions?page=${page}&pageSize=20`);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Ngân hàng câu hỏi</h1>
          <p>Tạo và quản lý câu hỏi dùng trong các đề kiểm tra.</p>
        </div>
        {data?.totalItems !== 0 && <Link to="new" className="button primary"><Icon name="plus" /> Tạo câu hỏi</Link>}
      </header>
      {state?.notice && <p className="feedback success" role="status"><Icon name="check" /> {state.notice}</p>}
      <div className="panel list-panel">
        {loading && <Loading />}
        {error != null && <LoadError error={error} retry={retry} />}
        {data && (data.totalItems === 0 ? (
          <EmptyState icon="bank" title="Bạn chưa có câu hỏi" description="Tạo câu hỏi đầu tiên để bắt đầu soạn đề.">
            <Link to="new" className="button primary"><Icon name="plus" /> Tạo câu hỏi đầu tiên</Link>
          </EmptyState>
        ) : (
          <>
            <div className="list-heading"><h2>Danh sách câu hỏi</h2><span>{data.totalItems} câu hỏi</span></div>
            <ul className="item-list">
              {data.items.map((question) => (
                <li key={question.id} className="list-row question-row">
                  <span className="badge">{questionLabels[question.type]}</span>
                  <span>{question.text}</span>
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
