import { useCallback, useRef, useState, type FormEvent } from "react";
import { Link, useBeforeUnload, useBlocker, useLocation, useNavigate, useParams } from "react-router";
import { ApiError, api, json, messageFor, questionLabels, type QuestionType } from "../../lib/api";
import { retryLoad } from "../../lib/sprint2";
import type { EditableQuestion, QuestionTopic } from "../../lib/sprint4";
import { useApiData } from "../../lib/use-api-data";
import CreateQuestionTopic from "../sharedcomponents/CreateQuestionTopic";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";

type Option = { id: number; text: string; isCorrect: boolean };

function initialOptions(type: QuestionType, create: (text?: string) => Option) {
  return type === "TrueFalse" ? [create("True"), create("False")] : Array.from({ length: 4 }, () => create());
}

export default function NewQuestionMain() {
  const { id } = useParams();
  const { search } = useLocation();
  const backTo = `/teacher/questions${search}`;
  const path = id ? `/questions/${encodeURIComponent(id)}` : "/questions";
  const question = useApiData<EditableQuestion>(id ? path : null);

  return <>
    <Link className="back-link" to={backTo}><Icon name="back" size={18} /> Ngân hàng câu hỏi</Link>
    <header className="page-header"><div><h1>{id ? "Sửa câu hỏi" : "Tạo câu hỏi"}</h1></div></header>
    {question.loading && <Loading />}
    {question.error != null && <LoadError error={question.error} retry={retryLoad(question.error, question.retry)} />}
    {(!id || question.data) && <QuestionForm key={path} path={path} backTo={backTo} initial={question.data} />}
  </>;
}

function QuestionForm({ path, backTo, initial }: { path: string; backTo: string; initial?: EditableQuestion }) {
  const navigate = useNavigate();
  const [initialOptionsState] = useState(() => initial?.options ??
    Array.from({ length: 4 }, (_, id) => ({ id, text: "", isCorrect: false })));
  const nextId = useRef(Math.max(3, ...initialOptionsState.map((option) => option.id)) + 1);
  const [type, setType] = useState<QuestionType>(initial?.type ?? "MultipleChoice");
  const [text, setText] = useState(initial?.text ?? "");
  const [options, setOptions] = useState<Option[]>(initialOptionsState);
  const initialTopicId = initial?.topicId == null ? "" : String(initial.topicId);
  const [selectedTopicId, setTopicId] = useState(initialTopicId);
  const [newTopicName, setNewTopicName] = useState("");
  const [topicNotice, setTopicNotice] = useState("");
  const [createTopic, setCreateTopic] = useState(false);
  const topics = useApiData<QuestionTopic[]>("/question-topics");
  const createdTopic = newTopicName ? topics.data?.find((topic) => topic.name === newTopicName) : undefined;
  const topicId = createdTopic ? String(createdTopic.id) : selectedTopicId;
  const [nextType, setNextType] = useState<QuestionType>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const saved = useRef(false);
  const dirty = type !== (initial?.type ?? "MultipleChoice") || text !== (initial?.text ?? "") ||
    topicId !== initialTopicId || Boolean(newTopicName) || JSON.stringify(options) !== JSON.stringify(initialOptionsState);
  const blocker = useBlocker(() => !saved.current && (dirty || saving.current));
  useBeforeUnload(useCallback((event) => {
    if (saved.current || (!dirty && !saving.current)) return;
    event.preventDefault();
    event.returnValue = "";
  }, [dirty]));

  function createOption(text = "") {
    return { id: nextId.current++, text, isCorrect: false };
  }

  function applyType(value: QuestionType) {
    setType(value);
    setOptions(initialOptions(value, createOption));
    setNextType(undefined);
    setErrors({});
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || topics.loading || (newTopicName && !createdTopic)) return;
    const fields: Record<string, string> = {};
    const correctCount = options.filter((option) => option.isCorrect).length;
    if (!text.trim()) fields.text = "Nhập nội dung câu hỏi.";
    options.forEach((option, index) => {
      if (!option.text.trim()) fields[`options[${index}].text`] = "Nhập nội dung phương án.";
    });
    if (type === "MultipleSelect" && correctCount < 2) fields.options = "Chọn ít nhất hai đáp án đúng.";
    if (type !== "MultipleSelect" && correctCount !== 1) fields.options = "Chọn một đáp án đúng.";
    setErrors(fields);
    if (Object.keys(fields).length) return;

    saving.current = true;
    setPending(true);
    try {
      await api(path, json(initial ? "PUT" : "POST", {
        type,
        text: text.trim(),
        options: options.map(({ text, isCorrect }) => ({ text: text.trim(), isCorrect })),
        topicId: topicId ? Number(topicId) : null,
      }));
      saved.current = true;
      navigate(backTo, { replace: true, state: { notice: initial && topicId !== initialTopicId
        ? "Đã lưu câu hỏi và cập nhật chủ đề." : "Đã lưu câu hỏi." } });
    } catch (error) {
      const mapped: Record<string, string> = {};
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.fields)) {
          const key = field.toLowerCase().replace(/^\$\./, "");
          const known = /^(text|type|topicid|options|options\[\d+\]\.text)$/.test(key);
          const target = known ? key : key.startsWith("options") ? "options" : "form";
          mapped[target] = messages.join(" ");
        }
      }
      if (mapped.topicid) topics.retry();
      if (!Object.keys(mapped).length) mapped.form = messageFor(error);
      setErrors(mapped);
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <form className="panel editor-panel form-stack" onSubmit={submit} noValidate>
        <fieldset className="form-stack question-form-fields" disabled={pending}>
        <div className="question-topic-field">
          <label className="field">Chủ đề
            <select value={topicId} disabled={topics.loading || !topics.data} onChange={(event) => {
              setTopicId(event.target.value);
              setNewTopicName("");
              setErrors((current) => ({ ...current, topicid: "" }));
            }} aria-invalid={Boolean(errors.topicid)} aria-describedby={errors.topicid ? "question-topic-error" : undefined}>
              <option value="">Chưa gán</option>
              {topicId && !topics.data?.some((topic) => String(topic.id) === topicId) && <option value={topicId}>Chủ đề #{topicId}</option>}
              {topics.data?.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
            </select>
          </label>
          <button className="button secondary" type="button" onClick={() => setCreateTopic(true)}>Tạo chủ đề</button>
        </div>
        {errors.topicid && <p className="field-error" id="question-topic-error" role="alert">{errors.topicid}</p>}
        {topicNotice && <p className="feedback success" role="status">{topicNotice}</p>}
        {topics.error != null && <LoadError error={topics.error} retry={topics.retry} />}
        <label className="field">
          Loại câu hỏi
          <select value={nextType ?? type} aria-invalid={Boolean(errors.type)} aria-describedby={errors.type ? "type-error" : undefined}
            onChange={(event) => {
              const value = event.target.value as QuestionType;
              const hasAnswers = options.some((option) => option.isCorrect || (type !== "TrueFalse" && option.text.trim()));
              if (hasAnswers) setNextType(value);
              else applyType(value);
            }}>
            {Object.entries(questionLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </select>
          {errors.type && <span className="field-error" id="type-error" role="alert">{errors.type}</span>}
        </label>
        <label className="field">
          Nội dung câu hỏi
          <textarea rows={3} value={text} onChange={(event) => setText(event.target.value)}
            placeholder="Nhập nội dung câu hỏi" required aria-invalid={Boolean(errors.text)}
            aria-describedby={errors.text ? "question-error" : undefined} />
          {errors.text && <span className="field-error" id="question-error" role="alert">{errors.text}</span>}
        </label>
        <fieldset className="option-group">
          <legend>Phương án trả lời</legend>
          <p className="field-help">{type === "MultipleSelect" ? "Đánh dấu ít nhất hai đáp án đúng." : "Đánh dấu một đáp án đúng."}</p>
          <div className="options">
            {options.map((option, index) => {
              const error = errors[`options[${index}].text`];
              const label = type === "TrueFalse" ? (option.text === "True" ? "Đúng" : "Sai") : `Phương án ${index + 1}`;
              return (
                <div className="option-row" key={option.id}>
                  <input type={type === "MultipleSelect" ? "checkbox" : "radio"} name="correct"
                    checked={option.isCorrect} aria-label={`${label} là đáp án đúng`}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setOptions((current) => current.map((item) => ({
                        ...item,
                        isCorrect: item.id === option.id ? checked : type === "MultipleSelect" && item.isCorrect,
                      })));
                    }} />
                  {type === "TrueFalse" ? <span>{label}</span> : (
                    <label className="field">
                      <span className="sr-only">{label}</span>
                      <input value={option.text} placeholder={label} required aria-invalid={Boolean(error)}
                        aria-describedby={error ? `option-error-${option.id}` : undefined}
                        onChange={(event) => {
                          const value = event.target.value;
                          setOptions((current) => current.map((item) => item.id === option.id ? { ...item, text: value } : item));
                        }} />
                      {error && <span className="field-error" role="alert" id={`option-error-${option.id}`}>{error}</span>}
                    </label>
                  )}
                  {type === "MultipleSelect" && (
                    <button type="button" className="icon-button" aria-label={`Bỏ phương án ${index + 1}`}
                      disabled={options.length <= 2}
                      onClick={() => setOptions(options.filter((item) => item.id !== option.id))}>
                      <Icon name="trash" size={18} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {errors.options && <p className="field-error" role="alert">{errors.options}</p>}
          {type === "MultipleSelect" && (
            <button type="button" className="button secondary add-option" onClick={() => {
              const option = createOption();
              setOptions((current) => [...current, option]);
            }}><Icon name="plus" /> Thêm phương án</button>
          )}
        </fieldset>
        {errors.form && <p className="feedback error" role="alert">{errors.form}</p>}
        </fieldset>
        <footer className="form-footer">
          <Link className="button secondary" to={backTo}>Hủy</Link>
          <button className="button primary" disabled={pending || topics.loading || Boolean(newTopicName && !createdTopic)}>
            {pending ? "Đang lưu…" : initial ? "Lưu thay đổi" : "Lưu câu hỏi"}
          </button>
        </footer>
      </form>
      {nextType && (
        <Modal title="Đổi loại câu hỏi?" titleId="change-question-type" onClose={() => setNextType(undefined)}>
          <p>Các phương án và đáp án đã nhập sẽ bị xóa khi đổi loại câu hỏi.</p>
          <div className="form-footer">
            <button className="button secondary" onClick={() => setNextType(undefined)}>Giữ loại hiện tại</button>
            <button className="button primary" onClick={() => applyType(nextType)}>Đổi loại</button>
          </div>
        </Modal>
      )}
      {createTopic && <CreateQuestionTopic onClose={() => setCreateTopic(false)} onCreated={(name, topic) => {
        if (topic?.id) {
          setTopicId(String(topic.id));
          setNewTopicName("");
        } else setNewTopicName(name);
        setTopicNotice(`Đã tạo chủ đề ${name}.`);
        setErrors((current) => ({ ...current, topicid: "" }));
        setCreateTopic(false);
        topics.retry();
      }} />}
      {blocker.state === "blocked" && !nextType && !createTopic && <Modal title="Bỏ thay đổi?" titleId="discard-question" onClose={blocker.reset}>
        <p>{pending ? "Câu hỏi đang được lưu." : "Các thay đổi chưa lưu sẽ bị mất."}</p>
        <div className="form-footer">
          <button className="button secondary" type="button" data-modal-initial-focus onClick={blocker.reset}>Ở lại</button>
          <button className="button primary" type="button" disabled={pending} onClick={blocker.proceed}>Rời trang</button>
        </div>
      </Modal>}
    </>
  );
}
