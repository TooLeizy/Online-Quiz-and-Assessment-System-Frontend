import LoginMain from "../components/login/LoginMain";

export function meta() {
  return [
    { title: "Đăng nhập | QuizSpace" },
    { name: "description", content: "Đăng nhập bằng tài khoản QuizSpace được cấp." },
  ];
}

export default function LoginRoute() {
  return <LoginMain />;
}
