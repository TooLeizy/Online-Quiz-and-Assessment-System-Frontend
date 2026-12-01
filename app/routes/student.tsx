import StudentMain from "../components/student/StudentMain";

export function meta() {
  return [
    { title: "Khu vực học sinh | QuizSpace" },
    { name: "description", content: "Khu vực học sinh của QuizSpace." },
  ];
}

export default function StudentRoute() {
  return <StudentMain />;
}
