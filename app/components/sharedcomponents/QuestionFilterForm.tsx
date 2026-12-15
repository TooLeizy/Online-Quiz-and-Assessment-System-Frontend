import { useState } from "react";
import type { QuestionFilters, QuestionTopic } from "../../lib/sprint4";

export default function QuestionFilterForm({ applied, topics, topicsLoading, onApply, onClear }: {
  applied: QuestionFilters;
  topics?: QuestionTopic[];
  topicsLoading: boolean;
  onApply: (filters: QuestionFilters) => void;
  onClear: () => void;
}) {
  const [keyword, setKeyword] = useState(applied.keyword);
  const [topicId, setTopicId] = useState(applied.topicId);

  return <form className="question-filters" role="search" onSubmit={(event) => {
    event.preventDefault();
    const trimmed = keyword.trim();
    setKeyword(trimmed);
    onApply({ keyword: trimmed, topicId });
  }}>
    <label className="field">
      Từ khóa
      <input type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Tìm trong nội dung câu hỏi" />
    </label>
    <label className="field">
      Chủ đề
      <select value={topicId} onChange={(event) => setTopicId(event.target.value)} disabled={topicsLoading || !topics}>
        <option value="">Tất cả chủ đề</option>
        {topicId && !topics?.some((topic) => String(topic.id) === topicId) && <option value={topicId}>Chủ đề #{topicId}</option>}
        {topics?.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
      </select>
    </label>
    <div className="actions">
      <button className="button primary" type="submit">Tìm kiếm</button>
      <button className="button secondary" type="button" disabled={!keyword && !topicId && !applied.keyword && !applied.topicId}
        onClick={() => { setKeyword(""); setTopicId(""); onClear(); }}>Xóa bộ lọc</button>
    </div>
  </form>;
}
