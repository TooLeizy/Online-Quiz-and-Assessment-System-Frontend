import NewQuestionMain from "../components/newquestion/NewQuestionMain";

export function meta() {
  return [
    { title: "Tạo câu hỏi | QuizSpace" },
    { name: "description", content: "Thêm câu hỏi vào ngân hàng." },
  ];
}

export default function NewQuestionRoute() {
  return <NewQuestionMain />;
}
