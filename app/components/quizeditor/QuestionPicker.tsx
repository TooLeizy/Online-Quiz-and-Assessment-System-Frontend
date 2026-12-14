import { useState } from "react";
import { questionLabels, type Page, type Question } from "../../lib/api";
import { useApiData } from "../../lib/use-api-data";
import { emptyQuestionFilters, questionQuery, type QuestionTopic } from "../../lib/sprint4";
import QuestionFilterForm from "../sharedcomponents/QuestionFilterForm";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Modal from "../sharedcomponents/Modal";
import Pagination from "../sharedcomponents/Pagination";

export default function QuestionPicker({ existing, onAdd, onClose }: {
  existing: Question[]; onAdd: (questions: Question[]) => void; onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(emptyQuestionFilters);
  const [selected, setSelected] = useState<Question[]>([]);
  const { data, error, loading, retry } = useApiData<Page<Question>>(`/questions?${questionQuery(filters, page)}`);
  const topics = useApiData<QuestionTopic[]>("/question-topics");
  const existingIds = new Set(existing.map((question) => question.id));
  const additions = selected.filter((question) => !existingIds.has(question.id));
  const selectedIds = new Set(selected.map((question) => question.id));
  const clear = () => { setFilters(emptyQuestionFilters); setPage(1); };

  return (
    <Modal title="Chọn từ ngân hàng" titleId="question-picker-title" onClose={onClose}>
      <div className="form-stack">
        <QuestionFilterForm key={JSON.stringify(filters)} applied={filters} topics={topics.data} topicsLoading={topics.loading}
          onApply={(next) => { setFilters(next); setPage(1); }} onClear={clear} />
        {topics.error != null && <LoadError error={topics.error} retry={topics.retry} />}
      </div>
      <div className="picker-body">
        {loading && <Loading />}
        {error != null && <LoadError error={error} retry={retry} />}
        {data && (data.totalItems === 0 ? <p>{filters.keyword || filters.topicId
          ? "Không tìm thấy câu hỏi phù hợp." : "Bạn chưa có câu hỏi."}</p> : (
          <>
            <ul className="item-list">
              {data.items.map((question) => {
                const alreadyAdded = existingIds.has(question.id);
                return (
                  <li key={question.id}>
                    <label className="picker-row">
                      <input type="checkbox" disabled={alreadyAdded} checked={alreadyAdded || selectedIds.has(question.id)}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setSelected((current) => checked
                            ? current.some((item) => item.id === question.id) ? current : [...current, question]
                            : current.filter((item) => item.id !== question.id));
                        }} />
                      <span>
                        <span className="badge">{questionLabels[question.type]}</span>
                        <span className="picker-text">{question.text}</span>
                        {alreadyAdded && <small>Đã có trong đề</small>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <Pagination data={data} changePage={setPage} />
          </>
        ))}
      </div>
      <div className="picker-footer">
        <span role="status">Đã chọn thêm {additions.length} câu</span>
        <div className="actions">
          <button className="button secondary" type="button" onClick={onClose}>Hủy</button>
          <button className="button primary" type="button" disabled={!additions.length}
            onClick={() => onAdd(additions)}>Thêm vào đề</button>
        </div>
      </div>
    </Modal>
  );
}
