import QuestionsMain from "../components/questions/QuestionsMain";

export function meta() {
  return [
    { title: "Ngân hàng câu hỏi | QuizSpace" },
    { name: "description", content: "Các câu hỏi trong ngân hàng của giáo viên." },
  ];
}

export default function QuestionsRoute() {
  return <QuestionsMain />;
}
