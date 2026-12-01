import { Navigate, useNavigate } from "react-router";
import logo from "../../assets/QuizSpace-logo.svg";
import { getSession, logout, roleHome } from "../../lib/api";
import Icon from "../sharedcomponents/Icon";

export default function StudentMain() {
  const navigate = useNavigate();
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== "Student") return <Navigate to={roleHome[session.role]} replace />;

  return (
    <main className="standalone-shell">
      <header className="standalone-header">
        <img src={logo} alt="QuizSpace" />
        <button className="button secondary" onClick={() => {
          logout();
          navigate("/login", { replace: true });
        }}><Icon name="logout" /> Đăng xuất</button>
      </header>
      <h1>Khu vực học sinh</h1>
      <p className="feedback success" role="status">Bạn đã đăng nhập thành công.</p>
    </main>
  );
}
