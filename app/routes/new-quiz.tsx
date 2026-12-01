import QuizEditorMain from "../components/quizeditor/QuizEditorMain";

export function meta() {
  return [
    { title: "Tạo đề nháp | QuizSpace" },
    { name: "description", content: "Soạn đề từ ngân hàng câu hỏi." },
  ];
}

export default function QuizEditorRoute() {
  return <QuizEditorMain />;
}
