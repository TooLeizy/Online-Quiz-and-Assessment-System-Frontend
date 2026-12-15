import { useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router";
import logo from "../assets/QuizSpace-logo.svg";
import Icon from "../components/sharedcomponents/Icon";
import { getSession, logout, roleHome } from "../lib/api";

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== "Admin") return <Navigate to={roleHome[session.role]} replace />;

  return (
    <div className="workspace">
      <a className="skip-link" href="#admin-content">Đến nội dung</a>
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="QuizSpace" />
          <button type="button" className="icon-button mobile-menu" aria-expanded={open}
            aria-controls="admin-navigation" aria-label={open ? "Đóng menu" : "Mở menu"}
            onClick={() => setOpen(!open)}><Icon name={open ? "close" : "menu"} /></button>
        </div>
        <div id="admin-navigation" className={`sidebar-body ${open ? "menu-open" : ""}`}>
          <nav aria-label="Khu vực quản trị">
            <NavLink to="/admin" end onClick={() => setOpen(false)}><Icon name="plus" /> Cấp tài khoản</NavLink>
            <NavLink to="/admin/classes" onClick={() => setOpen(false)}><Icon name="folder" /> Lớp học</NavLink>
            <NavLink to="/admin/teachers" onClick={() => setOpen(false)}><Icon name="user" /> Giáo viên</NavLink>
            <NavLink to="/admin/students" onClick={() => setOpen(false)}><Icon name="users" /> Học sinh</NavLink>
          </nav>
          <button className="sign-out" type="button" onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}><Icon name="logout" /> Đăng xuất</button>
        </div>
      </aside>
      <main className="workspace-main" id="admin-content" tabIndex={-1}>
        <section className="page-shell"><Outlet /></section>
      </main>
    </div>
  );
}
