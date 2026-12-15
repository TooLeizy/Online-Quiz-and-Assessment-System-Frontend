import AdminDirectoryMain from "../components/admin/AdminDirectoryMain";

export function meta() {
  return [{ title: "Lớp học | QuizSpace" }];
}

export default function AdminDirectoryRoute() {
  return <AdminDirectoryMain directory="classes" />;
}
