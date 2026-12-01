import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { ApiError, getSession, login, logout, messageFor, roleHome } from "../../lib/api";
import Icon from "../sharedcomponents/Icon";

export default function LoginMain() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const signingOut = state?.signOut === true;
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!signingOut) return;
    logout();
    navigate("/login", { replace: true });
  }, [navigate, signingOut]);
  const existing = getSession();
  if (existing && !signingOut) return <Navigate to={roleHome[existing.role]} replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username")).trim();
    const password = String(form.get("password"));
    if (!username || !password) {
      setError("Vui lòng nhập tên đăng nhập và mật khẩu.");
      return;
    }
    setError("");
    setPending(true);
    try {
      const role = await login(username, password);
      navigate(roleHome[role], { replace: true });
    } catch (error) {
      setError(error instanceof ApiError && error.status === 401
        ? "Tên đăng nhập hoặc mật khẩu không đúng."
        : messageFor(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="login">
      <header className="login-header">
        <h1>Đăng nhập</h1>
        <p>Sử dụng tài khoản được cấp để tiếp tục.</p>
      </header>
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          Tên đăng nhập
          <input name="username" autoComplete="username" placeholder="Nhập tên đăng nhập" required />
        </label>
        <div className="field">
          <label htmlFor="password">Mật khẩu</label>
          <div className="password-field">
            <input id="password" name="password" type={visible ? "text" : "password"}
              autoComplete="current-password" placeholder="Nhập mật khẩu" required />
            <button type="button" className="icon-button" aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              onClick={() => setVisible(!visible)}>
              <Icon name={visible ? "eyeOff" : "eye"} />
            </button>
          </div>
        </div>
        {error && <p className="feedback error" role="alert">{error}</p>}
        <button className="button primary login-submit" disabled={pending}>
          {pending ? "Đang đăng nhập…" : "Đăng nhập"}
        </button>
      </form>
      <p className="login-help">Cần hỗ trợ? Liên hệ quản trị viên.</p>
    </div>
  );
}
