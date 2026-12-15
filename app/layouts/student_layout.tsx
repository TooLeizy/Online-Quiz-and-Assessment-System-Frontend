import { useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router";
import logo from "../assets/QuizSpace-logo.svg";
import AccountProfile from "../components/sharedcomponents/AccountProfile";
import Icon from "../components/sharedcomponents/Icon";
import { getSession, roleHome } from "../lib/api";

export default function StudentLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== "Student") return <Navigate to={roleHome[session.role]} replace />;

  return (
    <div className="workspace">
      <a className="skip-link" href="#student-content">Đến nội dung</a>
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="QuizSpace" />
          <div className="actions sidebar-header-actions">
            <AccountProfile />
            <button className="icon-button mobile-menu" type="button" aria-expanded={open}
              aria-controls="student-navigation" aria-label={open ? "Đóng menu" : "Mở menu"}
              onClick={() => setOpen(!open)}><Icon name={open ? "close" : "menu"} /></button>
          </div>
        </div>
        <div id="student-navigation" className={`sidebar-body ${open ? "menu-open" : ""}`}>
          <nav aria-label="Khu vực học sinh">
            <NavLink to="/student/assignments" onClick={() => setOpen(false)}><Icon name="bank" /> Bài được giao</NavLink>
          </nav>
          <button className="sign-out" type="button" onClick={() =>
            navigate("/login", { replace: true, state: { signOut: true } })
          }><Icon name="logout" /> Đăng xuất</button>
        </div>
      </aside>
      <main className="workspace-main" id="student-content" tabIndex={-1}>
        <section className="page-shell"><Outlet /></section>
      </main>
    </div>
  );
}
