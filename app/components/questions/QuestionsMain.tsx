import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { questionLabels, type Page, type Question } from "../../lib/api";
import { useApiData } from "../../lib/use-api-data";
import { emptyQuestionFilters, questionQuery, type QuestionTopic } from "../../lib/sprint4";
import CreateQuestionTopic from "../sharedcomponents/CreateQuestionTopic";
import QuestionFilterForm from "../sharedcomponents/QuestionFilterForm";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Pagination from "../sharedcomponents/Pagination";

export default function QuestionsMain() {
  const [params, setParams] = useSearchParams();
  const { state, search } = useLocation();
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [topicNotice, setTopicNotice] = useState("");
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const filters = { keyword: params.get("keyword")?.trim() ?? "", topicId: params.get("topicId") ?? "" };
  const filtered = Boolean(filters.keyword || filters.topicId);
  const { data, error, loading, retry } = useApiData<Page<Question>>(`/questions?${questionQuery(filters, page)}`);
  const topics = useApiData<QuestionTopic[]>("/question-topics");
  const clear = () => setParams(questionQuery(emptyQuestionFilters));

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Ngân hàng câu hỏi</h1>
          <p>Tạo và quản lý câu hỏi dùng trong các đề kiểm tra.</p>
        </div>
        <div className="actions question-actions">
          <button type="button" className="button secondary" onClick={() => setShowTopicForm(true)}>Tạo chủ đề</button>
          {(filtered || data?.totalItems !== 0) && <Link to={{ pathname: "new", search }} className="button primary">
            <Icon name="plus" /> Tạo câu hỏi
          </Link>}
        </div>
      </header>
      {state?.notice && <p className="feedback success" role="status"><Icon name="check" /> {state.notice}</p>}
      {topicNotice && <p className="feedback success" role="status">{topicNotice}</p>}
      <div className="panel editor-panel sprint-panel">
        <QuestionFilterForm key={JSON.stringify(filters)} applied={filters} topics={topics.data} topicsLoading={topics.loading}
          onApply={(next) => setParams(questionQuery(next))} onClear={clear} />
        {topics.error != null && <LoadError error={topics.error} retry={topics.retry} />}
      </div>
      <div className="panel list-panel">
        {loading && <Loading />}
        {error != null && <LoadError error={error} retry={retry} />}
        {data && (data.totalItems === 0 ? (
          <EmptyState icon="bank" title={filtered ? "Không tìm thấy câu hỏi phù hợp" : "Bạn chưa có câu hỏi"}
            description={filtered ? "Thử từ khóa hoặc chủ đề khác." : "Tạo câu hỏi đầu tiên để bắt đầu soạn đề."}>
            {filtered ? <button type="button" className="button secondary" onClick={clear}>Xóa bộ lọc</button>
              : <Link to={{ pathname: "new", search }} className="button primary"><Icon name="plus" /> Tạo câu hỏi đầu tiên</Link>}
          </EmptyState>
        ) : (
          <>
            <div className="list-heading"><h2>Danh sách câu hỏi</h2><span>{data.totalItems} câu hỏi</span></div>
            <ul className="item-list">
              {data.items.map((question) => (
                <li key={question.id} className="list-row editable-question-row">
                  <span className="badge">{questionLabels[question.type]}</span>
                  <span>{question.text}</span>
                  <Link className="button secondary" to={{ pathname: `${question.id}/edit`, search }}
                    aria-label={`Sửa câu hỏi: ${question.text}`}>Sửa</Link>
                </li>
              ))}
            </ul>
            <Pagination data={data} changePage={(value) => setParams(questionQuery(filters, value))} />
          </>
        ))}
      </div>
      {showTopicForm && <CreateQuestionTopic onClose={() => setShowTopicForm(false)} onCreated={(name) => {
        setTopicNotice(`Đã tạo chủ đề ${name}.`);
        setShowTopicForm(false);
        topics.retry();
      }} />}
    </>
  );
}
