import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { PaginationBar } from "./PaginationBar";

export function DataTable({
  columns = [],
  data = [],
  rowKey = (row, i) => row.id ?? i,
  loading = false,
  emptyMessage = "No records found.",
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  page = 1,
  pageSize = 20,
  total = 0,
  onPageChange,
  onPageSizeChange,
  itemLabel = "records",
  toolbarExtra = null,
}) {
  const [localSearch, setLocalSearch] = useState(searchValue || "");

  useEffect(() => {
    setLocalSearch(searchValue || "");
  }, [searchValue]);

  useEffect(() => {
    if (!onSearchChange) return undefined;
    const t = setTimeout(() => {
      if (localSearch !== (searchValue || "")) {
        onSearchChange(localSearch);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [localSearch, searchValue, onSearchChange]);

  return (
    <div className="portal-card flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-[#EAECEF] overflow-hidden">
      {(onSearchChange || toolbarExtra) && (
        <div className="shrink-0 p-4 border-b border-[#EAECEF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {onSearchChange ? (
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 text-sm border border-[#EAECEF] rounded-lg focus:outline-none focus:border-[#141517]"
              />
            </div>
          ) : (
            <div />
          )}
          {toolbarExtra && <div className="flex items-center gap-2 flex-wrap">{toolbarExtra}</div>}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-[#FAFAFA] border-b border-[#EAECEF]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 ${
                    col.align === "right" ? "text-right" : ""
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECEF]">
            {loading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <div className="h-4 bg-zinc-100 rounded animate-pulse w-2/3" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-zinc-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr key={rowKey(row, i)} className="hover:bg-[#FAFAFA] transition-colors">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 text-[13px] text-zinc-700 ${
                        col.align === "right" ? "text-right" : ""
                      }`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && (
        <PaginationBar
          currentPage={page}
          totalItems={total || data.length}
          itemsPerPage={pageSize}
          onPageChange={onPageChange}
          onItemsPerPageChange={onPageSizeChange}
          itemLabel={itemLabel}
          loading={loading}
        />
      )}
    </div>
  );
}
