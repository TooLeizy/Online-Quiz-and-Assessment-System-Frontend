import { useState } from "react";
import { questionLabels, type Page, type Question } from "../../lib/api";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Modal from "../sharedcomponents/Modal";
import Pagination from "../sharedcomponents/Pagination";

export default function QuestionPicker({ existing, onAdd, onClose }: {
  existing: Question[]; onAdd: (questions: Question[]) => void; onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Question[]>([]);
  const { data, error, loading, retry } = useApiData<Page<Question>>(`/questions?page=${page}&pageSize=20`);
  const existingIds = new Set(existing.map((question) => question.id));
  const selectedIds = new Set(selected.map((question) => question.id));

  return (
    <Modal title="Chọn từ ngân hàng" titleId="question-picker-title" onClose={onClose}>
      <p className="field-help">Chọn các câu hỏi bạn muốn thêm vào đề.</p>
      <div className="picker-body">
        {loading && <Loading />}
        {error != null && <LoadError error={error} retry={retry} />}
        {data && (data.totalItems === 0 ? <p>Bạn chưa có câu hỏi.</p> : (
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
                            ? [...current, question]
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
        <span role="status">Đã chọn thêm {selected.length} câu</span>
        <div className="actions">
          <button className="button secondary" type="button" onClick={onClose}>Hủy</button>
          <button className="button primary" type="button" disabled={!selected.length}
            onClick={() => onAdd(selected)}>Thêm vào đề</button>
        </div>
      </div>
    </Modal>
  );
}
