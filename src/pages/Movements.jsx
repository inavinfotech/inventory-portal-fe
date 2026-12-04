import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Loader2,
  ArrowUpRight,
  ArrowDownLeft,
  Settings2,
  Box,
} from "lucide-react";
import { inventoryService } from "../services/api";
import { PaginationBar, LoadingScreen } from "../shared";

const Movements = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchMovements();
  }, [type]);

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const params = { limit: 200 };
      if (type) params.type = type;
      const res = await inventoryService.getMovements(params);
      setMovements(res.data.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredMovements = useMemo(() => {
    if (!searchTerm) return movements;
    const term = searchTerm.toLowerCase();
    return movements.filter(
      (m) =>
        (m.reference_id?.toLowerCase() || "").includes(term) ||
        m.product_id.toString().includes(term) ||
        m.type.toLowerCase().includes(term),
    );
  }, [movements, searchTerm]);

  const paginatedMovements = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredMovements.slice(start, start + itemsPerPage);
  }, [filteredMovements, currentPage, itemsPerPage]);

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] lg:h-[calc(100vh-7.5rem)] gap-4 overflow-hidden">
      <div className="shrink-0 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 tracking-tight">
            Stock Audit Trail
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Verifiable ledger of all warehouse inbound and outbound traffic
          </p>
        </div>
      </div>

      <div className="shrink-0 flex flex-col gap-3 bg-white p-3.5 rounded-xl border border-[#EAECEF] sm:flex-row sm:items-center">
        <div className="flex-1 relative group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by reference ID..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#EAECEF] rounded-lg text-sm focus:border-[#141517] outline-none transition-colors"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3.5 py-2 bg-white border border-[#EAECEF] rounded-lg text-sm font-medium text-gray-700 focus:border-[#141517] outline-none transition-colors cursor-pointer"
        >
          <option value="">All Transactions</option>
          <option value="IN">Stock Inbound</option>
          <option value="OUT">Stock Outbound</option>
          <option value="ADJUST">Inventory Adjust</option>
        </select>
      </div>

      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-[#EAECEF] overflow-hidden">
        <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
          {loading ? (
            <LoadingScreen label="Loading stock movements" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-[#FAFAFA] border-b border-[#EAECEF] uppercase text-[11px] font-medium text-gray-500 tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Status &amp; Type</th>
                  <th className="px-6 py-3.5">Target Product</th>
                  <th className="px-6 py-3.5">Quantity Delta</th>
                  <th className="px-6 py-3.5">Reference Source</th>
                  <th className="px-6 py-3.5">Fulfillment Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {paginatedMovements.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                      No warehouse movements recorded yet.
                    </td>
                  </tr>
                ) : (
                  paginatedMovements.map((m) => (
                    <tr key={m.id} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                            m.type === "IN"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : m.type === "OUT"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-[#F4F5F6] text-gray-800 border border-[#EAECEF]"
                          }`}
                        >
                          {m.type === "IN" ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : m.type === "OUT" ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <Settings2 className="h-3 w-3" />
                          )}
                          {m.type === "IN"
                            ? "Inbound"
                            : m.type === "OUT"
                              ? "Outbound"
                              : "Adjust"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Box className="h-4 w-4 text-gray-300" />
                          <span className="font-semibold text-gray-900">
                            #PX-{m.product_id}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-semibold tabular-nums ${m.quantity > 0 ? "text-emerald-600" : "text-rose-600"}`}
                        >
                          {m.quantity > 0 ? `+${m.quantity}` : m.quantity} units
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-gray-500 px-2 py-0.5 bg-[#FAFAFA] rounded border border-[#EAECEF]">
                          {m.reference_id || "manual_entry"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs tabular-nums">
                        {new Date(m.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        <PaginationBar
          currentPage={currentPage}
          totalItems={filteredMovements.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(n) => {
            setItemsPerPage(n);
            setCurrentPage(1);
          }}
          itemLabel="movements"
          loading={loading}
        />
      </div>
    </div>
  );
};

export default Movements;
