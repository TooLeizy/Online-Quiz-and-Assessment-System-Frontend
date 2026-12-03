import { Navigate } from "react-router";
import { getSession, roleHome } from "../../lib/api";

export default function StudentMain() {
  const session = getSession();
  return <Navigate to={session ? roleHome[session.role] : "/login"} replace />;
}
