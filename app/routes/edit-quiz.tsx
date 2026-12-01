import QuizEditorMain from "../components/quizeditor/QuizEditorMain";

export function meta() {
  return [
    { title: "Chỉnh sửa đề nháp | QuizSpace" },
    { name: "description", content: "Chỉnh sửa tiêu đề và thứ tự câu hỏi." },
  ];
}

export default function QuizEditorRoute() {
  return <QuizEditorMain />;
}
