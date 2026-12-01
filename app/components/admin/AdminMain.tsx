import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import logo from "../../assets/QuizSpace-logo.svg";
import { ApiError, api, getSession, json, logout, messageFor, roleHome } from "../../lib/api";
import Icon from "../sharedcomponents/Icon";

export default function AdminMain() {
  const navigate = useNavigate();
  const [role, setRole] = useState("Student");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== "Admin") return <Navigate to={roleHome[session.role]} replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      username: String(values.get("username")).trim(),
      password: String(values.get("password")),
      role,
      personCode: String(values.get("personCode")).trim(),
      fullName: String(values.get("fullName")).trim(),
      gender: String(values.get("gender")).trim(),
    };
    setNotice("");
    if (Object.values(payload).some((value) => !value.trim())) {
      setError("Điền đầy đủ thông tin tài khoản.");
      return;
    }
    setError("");
    setPending(true);
    try {
      await api("/users", json("POST", payload));
      form.reset();
      setRole("Student");
      setNotice("Đã cấp tài khoản.");
    } catch (error) {
      const details = error instanceof ApiError ? Object.values(error.fields).flat().join(" ") : "";
      setError(details || messageFor(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="standalone-shell">
      <header className="standalone-header">
        <img src={logo} alt="QuizSpace" />
        <button className="button secondary" onClick={() => {
          logout();
          navigate("/login", { replace: true });
        }}><Icon name="logout" /> Đăng xuất</button>
      </header>
      <div className="page-header"><div><h1>Cấp tài khoản</h1><p>Tạo tài khoản cho học sinh và giáo viên.</p></div></div>
      <form className="panel editor-panel form-stack" onSubmit={submit}>
        <div className="field-grid">
          <label className="field">Vai trò<select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="Student">Học sinh</option><option value="Teacher">Giáo viên</option>
          </select></label>
          <label className="field">{role === "Teacher" ? "Mã giáo viên" : "Mã sinh viên"}<input name="personCode" required maxLength={50} /></label>
          <label className="field">Họ và tên<input name="fullName" required maxLength={150} /></label>
          <label className="field">Giới tính<select name="gender" required defaultValue="">
            <option value="" disabled>Chọn giới tính</option>
            <option>Nam</option><option>Nữ</option><option>Khác</option>
          </select></label>
          <label className="field">Tên đăng nhập<input name="username" required maxLength={100} autoComplete="off" /></label>
          <label className="field">Mật khẩu<input name="password" type="password" required maxLength={72} autoComplete="new-password" /></label>
        </div>
        {error && <p className="feedback error" role="alert">{error}</p>}
        {notice && <p className="feedback success" role="status">{notice}</p>}
        <footer className="form-footer">
          <button className="button primary" disabled={pending}>{pending ? "Đang cấp…" : "Cấp tài khoản"}</button>
        </footer>
      </form>
    </main>
  );
}
