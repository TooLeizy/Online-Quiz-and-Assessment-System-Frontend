import { Outlet } from "react-router";
import logo from "../assets/QuizSpace-logo.svg";
import reference from "../../doc/mẫu giao diện login.png";

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <aside className="auth-brand">
        <img className="auth-logo" src={logo} alt="QuizSpace" />
        <p>Nền tảng kiểm tra trực tuyến</p>
        <div className="auth-illustration" aria-hidden="true" style={{ backgroundImage: `url("${reference}")` }} />
      </aside>
      <main className="auth-main">
        <img className="mobile-logo" src={logo} alt="QuizSpace" />
        <Outlet />
      </main>
    </div>
  );
}
