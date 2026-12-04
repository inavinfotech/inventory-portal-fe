import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
}

export function PaginationBar({
  currentPage = 1,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange,
  onItemsPerPageChange,
  itemLabel = "records",
  pageSizeOptions = [10, 25, 50, 100],
  loading = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endItem = Math.min(safePage * itemsPerPage, totalItems);
  const pages = getPageNumbers(safePage, totalPages);

  return (
    <div className="shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 bg-white border-t border-[#EAECEF]">
      <div className="text-xs text-gray-500 tabular-nums">
        Showing{" "}
        <span className="font-semibold text-gray-900">{startItem}</span> to{" "}
        <span className="font-semibold text-gray-900">{endItem}</span> of{" "}
        <span className="font-semibold text-gray-900">{totalItems}</span>{" "}
        {itemLabel}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {onItemsPerPageChange && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Rows per page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
              className="bg-white border border-[#EAECEF] text-gray-800 text-xs font-medium rounded-lg px-2 py-1 focus:outline-none focus:border-[#141517] cursor-pointer tabular-nums"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={safePage <= 1 || loading}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-[#F4F5F6] hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            title="First Page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1 || loading}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-[#F4F5F6] hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            title="Previous Page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pages.map((pg, idx) =>
            pg === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-xs text-gray-400"
              >
                ...
              </span>
            ) : (
              <button
                key={pg}
                type="button"
                onClick={() => onPageChange(pg)}
                disabled={loading}
                className={`min-w-[30px] h-7 px-2 text-xs font-medium rounded-lg transition-colors cursor-pointer tabular-nums ${
                  safePage === pg
                    ? "bg-[#141517] text-white"
                    : "text-gray-600 hover:bg-[#F4F5F6] hover:text-gray-900"
                }`}
              >
                {pg}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages || loading}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-[#F4F5F6] hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            title="Next Page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={safePage >= totalPages || loading}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-[#F4F5F6] hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            title="Last Page"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

