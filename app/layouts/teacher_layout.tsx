import { useState } from "react";
import { NavLink, Navigate, Outlet, useNavigate } from "react-router";
import logo from "../assets/QuizSpace-logo.svg";
import AccountProfile from "../components/sharedcomponents/AccountProfile";
import Icon from "../components/sharedcomponents/Icon";
import { getSession, roleHome } from "../lib/api";

export default function TeacherLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== "Teacher") return <Navigate to={roleHome[session.role]} replace />;

  return (
    <div className="workspace">
      <a className="skip-link" href="#workspace-content">Đến nội dung</a>
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="QuizSpace" />
          <div className="actions sidebar-header-actions">
            <AccountProfile />
            <button type="button" className="icon-button mobile-menu" aria-expanded={menuOpen}
              aria-controls="teacher-navigation" aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
              onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
        <div className={`sidebar-body ${menuOpen ? "menu-open" : ""}`} id="teacher-navigation">
          <nav aria-label="Khu vực giáo viên">
            <NavLink to="/teacher/questions" onClick={() => setMenuOpen(false)}>
              <Icon name="bank" /> Ngân hàng câu hỏi
            </NavLink>
            <NavLink to="/teacher/quizzes" onClick={() => setMenuOpen(false)}>
              <Icon name="folder" /> Đề nháp
            </NavLink>
            <NavLink to="/teacher/classes" onClick={() => setMenuOpen(false)}>
              <Icon name="users" /> Lớp học
            </NavLink>
            <NavLink to="/teacher/assignments" onClick={() => setMenuOpen(false)}>
              <Icon name="clock" /> Lịch sử giao đề
            </NavLink>
          </nav>
          <button className="sign-out" type="button" onClick={() => {
            navigate("/login", { replace: true, state: { signOut: true } });
          }}><Icon name="logout" /> Đăng xuất</button>
        </div>
      </aside>
      <main className="workspace-main" id="workspace-content" tabIndex={-1}>
        <section className="page-shell"><Outlet /></section>
      </main>
    </div>
  );
}
