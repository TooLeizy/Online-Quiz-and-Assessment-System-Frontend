import { useCallback, useRef, useState, type FormEvent } from "react";
import { Link, useBeforeUnload, useBlocker, useNavigate, useParams } from "react-router";
import { ApiError, api, json, messageFor, questionLabels, type Question, type QuizDetail } from "../../lib/api";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "../sharedcomponents/Feedback";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";
import QuestionPicker from "./QuestionPicker";

export default function QuizEditorMain() {
  const { id } = useParams();
  const { data, error, loading, retry } = useApiData<QuizDetail>(id ? `/quizzes/${encodeURIComponent(id)}` : null);
  const editing = Boolean(id);

  return (
    <>
      <Link className="back-link" to="/teacher/quizzes"><Icon name="back" size={18} /> Đề nháp</Link>
      <header className="page-header">
        <div>
          <h1>{editing ? "Chỉnh sửa đề nháp" : "Tạo đề nháp"}</h1>
          <p>Chọn câu hỏi từ ngân hàng và sắp xếp theo thứ tự mong muốn.</p>
        </div>
      </header>
      {loading && <div className="panel"><Loading /></div>}
      {error != null && (
        <LoadError error={error} retry={error instanceof ApiError && error.status === 404 ? undefined : retry} />
      )}
      {(!editing || data) && <QuizForm key={id ?? "new"} id={id} initial={data} />}
    </>
  );
}

function QuizForm({ id, initial }: { id?: string; initial?: QuizDetail }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [questions, setQuestions] = useState<Question[]>(initial?.questions ?? []);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [pending, setPending] = useState(false);
  const saved = useRef(false);
  const initialQuestions = initial?.questions ?? [];
  const dirty = title !== (initial?.title ?? "") || questions.length !== initialQuestions.length ||
    questions.some((question, index) => question.id !== initialQuestions[index]?.id);

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !saved.current && (dirty || pending) && currentLocation.pathname !== nextLocation.pathname,
  );
  useBeforeUnload(useCallback((event) => {
    if (saved.current || (!dirty && !pending)) return;
    event.preventDefault();
    event.returnValue = "";
  }, [dirty, pending]));

  function move(index: number, offset: number) {
    const next = [...questions];
    const target = index + offset;
    [next[index], next[target]] = [next[target], next[index]];
    setQuestions(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const value = title.trim();
    setSaveError("");
    if (!value || title.length > 250) {
      setTitleError(!value ? "Nhập tiêu đề đề nháp." : "Tiêu đề tối đa 250 ký tự.");
      return;
    }
    setTitleError("");
    setPending(true);
    try {
      const settings = id && (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "settings";
      await api(id ? `/quizzes/${encodeURIComponent(id)}` : "/quizzes", json(id ? "PUT" : "POST", {
        title: value,
        questionIds: questions.map((question) => question.id),
      }));
      saved.current = true;
      const target = settings ? `/teacher/quizzes/${id}/settings` : "/teacher/quizzes";
      navigate(target, { replace: true, state: { notice: "Đã lưu đề nháp" } });
    } catch (error) {
      const field = error instanceof ApiError
        ? Object.entries(error.fields).find(([name]) => name.toLowerCase() === "title")?.[1]
        : undefined;
      if (field?.length) setTitleError(field.join(" "));
      else setSaveError(messageFor(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form className="panel editor-panel form-stack" onSubmit={submit} noValidate>
        <label className="field">
          Tiêu đề đề nháp
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nhập tiêu đề đề nháp"
            required aria-invalid={Boolean(titleError) || title.length > 250}
            aria-describedby={titleError ? "quiz-title-error quiz-title-count" : "quiz-title-count"} />
          <span className={title.length > 250 ? "field-error" : "field-help"} id="quiz-title-count">{title.length} / 250 ký tự</span>
          {titleError && <span className="field-error" id="quiz-title-error" role="alert">{titleError}</span>}
        </label>
        <section className="selected-section" aria-labelledby="selected-questions">
          <div className="section-header">
            <div><h2 id="selected-questions">Câu hỏi trong đề</h2><p>{questions.length} câu hỏi</p></div>
            <button className="button secondary" type="button" onClick={() => setPickerOpen(true)}>
              <Icon name="plus" /> Chọn từ ngân hàng
            </button>
          </div>
          {questions.length === 0 ? <p className="selection-empty">Đề nháp chưa có câu hỏi.</p> : (
            <ol className="item-list">
              {questions.map((question, index) => (
                <li className="selected-row" key={question.id}>
                  <span className="question-number" aria-label={`Câu ${index + 1}`}>{index + 1}</span>
                  <div className="selected-text">
                    <span className="badge">{questionLabels[question.type]}</span>
                    <p>{question.text}</p>
                  </div>
                  <div className="actions selected-actions">
                    <button className="icon-button" type="button" disabled={index === 0}
                      aria-label={`Đưa câu ${index + 1} lên`} title="Lên" onClick={() => move(index, -1)}><Icon name="up" /></button>
                    <button className="icon-button" type="button" disabled={index === questions.length - 1}
                      aria-label={`Đưa câu ${index + 1} xuống`} title="Xuống" onClick={() => move(index, 1)}><Icon name="down" /></button>
                    <button className="icon-button remove" type="button" aria-label={`Bỏ câu ${index + 1}`} title="Bỏ"
                      onClick={() => setQuestions(questions.filter((item) => item.id !== question.id))}><Icon name="trash" /></button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
        {saveError && <p className="feedback error" role="alert">{saveError}</p>}
        <footer className="form-footer">
          <Link className="button secondary" to="/teacher/quizzes">Hủy</Link>
          {id && (dirty
            ? <button className="button secondary" type="submit" value="settings" disabled={pending}>Lưu và mở cài đặt</button>
            : <Link className="button secondary" to={`/teacher/quizzes/${id}/settings`}>Cài đặt thời gian</Link>)}
          <button className="button primary" disabled={pending}>{pending ? "Đang lưu…" : "Lưu đề nháp"}</button>
        </footer>
      </form>
      {pickerOpen && (
        <QuestionPicker existing={questions} onClose={() => setPickerOpen(false)} onAdd={(added) => {
          setQuestions((current) => [...current, ...added]);
          setPickerOpen(false);
        }} />
      )}
      {blocker.state === "blocked" && (
        <Modal title="Bỏ thay đổi?" titleId="discard-quiz" onClose={blocker.reset}>
          <p>Các thay đổi chưa lưu sẽ bị mất khi bạn rời trang.</p>
          <div className="form-footer">
            <button className="button secondary" onClick={blocker.reset}>Tiếp tục chỉnh sửa</button>
            <button className="button primary" onClick={blocker.proceed}>Bỏ thay đổi</button>
          </div>
        </Modal>
      )}
    </>
  );
}
