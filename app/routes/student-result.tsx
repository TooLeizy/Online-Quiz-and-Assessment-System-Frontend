import StudentResultMain from "../components/studentresult/StudentResultMain";

export function meta() {
  return [{ title: "Kết quả bài kiểm tra | QuizSpace" }];
}

export default function StudentResultRoute() {
  return <StudentResultMain />;
}
