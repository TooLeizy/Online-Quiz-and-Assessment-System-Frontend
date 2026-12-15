import { useState } from "react";
import { retryLoad } from "../../lib/sprint2";
import type { UserProfile } from "../../lib/sprint-extra";
import { useApiData } from "../../lib/use-api-data";
import { LoadError, Loading } from "./Feedback";
import Icon from "./Icon";
import Modal from "./Modal";

export default function AccountProfile() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="icon-button" aria-label="Thông tin cá nhân"
        aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Icon name="user" />
      </button>
      {open && <ProfileDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function ProfileDialog({ onClose }: { onClose: () => void }) {
  const { data, error, loading, retry } = useApiData<UserProfile>("/users/me");
  const isTeacher = data?.role === "Teacher";

  return (
    <Modal title="Thông tin cá nhân" titleId="account-profile-title" onClose={onClose}>
      {loading && <Loading />}
      {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
      {data && <dl className="sprint-details">
        <dt>Họ và tên</dt><dd>{data.fullName || "—"}</dd>
        <dt>Tên đăng nhập</dt><dd>{data.username}</dd>
        <dt>Vai trò</dt><dd>{isTeacher ? "Giáo viên" : "Học sinh"}</dd>
        <dt>{isTeacher ? "Mã giáo viên" : "Mã học sinh"}</dt><dd>{data.personCode || "—"}</dd>
      </dl>}
    </Modal>
  );
}
