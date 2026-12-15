import { useState } from "react";
import type { Page } from "../../lib/api";
import { retryLoad } from "../../lib/sprint2";
import type { AdminClass, UserProfile } from "../../lib/sprint-extra";
import { useApiData } from "../../lib/use-api-data";
import { EmptyState, LoadError, Loading } from "../sharedcomponents/Feedback";
import Pagination from "../sharedcomponents/Pagination";

const directories = {
  classes: { title: "Lớp học", empty: "Chưa có lớp học", label: "Giáo viên phụ trách" },
  teachers: { title: "Giáo viên", empty: "Chưa có giáo viên", label: "Mã giáo viên" },
  students: { title: "Học sinh", empty: "Chưa có học sinh", label: "Mã học sinh" },
};

export default function AdminDirectoryMain({ directory }: { directory: keyof typeof directories }) {
  const [page, setPage] = useState(1);
  const { title, empty, label } = directories[directory];
  const { data, error, loading, retry } = useApiData<Page<AdminClass | UserProfile>>(
    `/admin/${directory}?page=${page}&pageSize=20`,
  );

  return (
    <>
      <header className="page-header"><h1>{title}</h1></header>
      {loading && <Loading />}
      {error != null && <LoadError error={error} retry={retryLoad(error, retry)} />}
      {data && <section className="panel list-panel" aria-label={`Danh sách ${title.toLowerCase()}`}>
        {data.items.length === 0
          ? <EmptyState icon="users" title={empty} description="Danh sách hiện chưa có dữ liệu." />
          : <ul className="item-list">{data.items.map((item) => {
              const isClass = "teacherName" in item;
              return <li className="list-row sprint-list-row" key={item.id}>
                <strong>{isClass ? item.name : item.fullName || item.username}</strong>
                <span>{label}: {(isClass ? item.teacherName : item.personCode) || "—"}</span>
              </li>;
            })}</ul>}
        {data.totalItems > data.pageSize && <Pagination data={data} changePage={setPage} />}
      </section>}
    </>
  );
}
