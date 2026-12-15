import AdminDirectoryMain from "../components/admin/AdminDirectoryMain";

export function meta() {
  return [{ title: "Giáo viên | QuizSpace" }];
}

export default function AdminDirectoryRoute() {
  return <AdminDirectoryMain directory="teachers" />;
}
