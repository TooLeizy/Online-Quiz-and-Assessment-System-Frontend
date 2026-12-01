import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, api, json, messageFor, questionLabels, type QuestionType } from "../../lib/api";
import Icon from "../sharedcomponents/Icon";
import Modal from "../sharedcomponents/Modal";

type Option = { id: number; text: string; isCorrect: boolean };

function initialOptions(type: QuestionType, create: (text?: string) => Option) {
  return type === "TrueFalse" ? [create("True"), create("False")] : Array.from({ length: 4 }, () => create());
}

export default function NewQuestionMain() {
  const navigate = useNavigate();
  const nextId = useRef(4);
  const [type, setType] = useState<QuestionType>("MultipleChoice");
  const [text, setText] = useState("");
  const [options, setOptions] = useState<Option[]>(() =>
    Array.from({ length: 4 }, (_, id) => ({ id, text: "", isCorrect: false })),
  );
  const [nextType, setNextType] = useState<QuestionType>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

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
    if (pending) return;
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

    setPending(true);
    try {
      await api("/questions", json("POST", {
        type,
        text: text.trim(),
        options: options.map(({ text, isCorrect }) => ({ text: text.trim(), isCorrect })),
      }));
      navigate("/teacher/questions", { replace: true, state: { notice: "Đã lưu câu hỏi" } });
    } catch (error) {
      const mapped: Record<string, string> = {};
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.fields)) {
          const key = field.toLowerCase().replace(/^\$\./, "");
          const known = /^(text|type|options|options\[\d+\]\.text)$/.test(key);
          const target = known ? key : key.startsWith("options") ? "options" : "form";
          mapped[target] = messages.join(" ");
        }
      }
      if (!Object.keys(mapped).length) mapped.form = messageFor(error);
      setErrors(mapped);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Link className="back-link" to="/teacher/questions"><Icon name="back" size={18} /> Ngân hàng câu hỏi</Link>
      <header className="page-header"><div><h1>Tạo câu hỏi</h1><p>Thêm câu hỏi và xác định đáp án đúng.</p></div></header>
      <form className="panel editor-panel form-stack" onSubmit={submit} noValidate>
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
        <footer className="form-footer">
          <Link className="button secondary" to="/teacher/questions">Hủy</Link>
          <button className="button primary" disabled={pending}>{pending ? "Đang lưu…" : "Lưu câu hỏi"}</button>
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
    </>
  );
}
