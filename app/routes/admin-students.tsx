import AdminDirectoryMain from "../components/admin/AdminDirectoryMain";

export function meta() {
  return [{ title: "Học sinh | QuizSpace" }];
}

export default function AdminDirectoryRoute() {
  return <AdminDirectoryMain directory="students" />;
}
