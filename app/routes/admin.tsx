import AdminMain from "../components/admin/AdminMain";

export function meta() {
  return [
    { title: "Cấp tài khoản | QuizSpace" },
    { name: "description", content: "Cấp tài khoản cho học sinh và giáo viên." },
  ];
}

export default function AdminRoute() {
  return <AdminMain />;
}
