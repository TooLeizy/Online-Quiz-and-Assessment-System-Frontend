import type { Page } from "../../lib/api";

export default function Pagination({ data, changePage }: {
  data: Page<unknown>; changePage: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(data.totalItems / data.pageSize));
  return (
    <nav className="pagination" aria-label="Phân trang">
      <span>Trang {data.page} / {totalPages}</span>
      <div className="actions">
        <button className="button secondary" type="button" disabled={data.page <= 1}
          onClick={() => changePage(data.page - 1)}>Trước</button>
        <button className="button secondary" type="button" disabled={data.page >= totalPages}
          onClick={() => changePage(data.page + 1)}>Sau</button>
      </div>
    </nav>
  );
}
