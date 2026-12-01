import QuizzesMain from "../components/quizzes/QuizzesMain";

export function meta() {
  return [
    { title: "Đề nháp | QuizSpace" },
    { name: "description", content: "Danh sách đề nháp của giáo viên." },
  ];
}

export default function QuizzesRoute() {
  return <QuizzesMain />;
}
