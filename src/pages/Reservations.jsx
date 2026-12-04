import React, { useState, useEffect, useMemo } from "react";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { reservationService } from "../services/api";
import { PaginationBar, LoadingScreen } from "../shared";

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const res = await reservationService.getReservations();
      setReservations(res.data.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      if (action === "confirm") await reservationService.confirm(id);
      else if (action === "release") await reservationService.release(id);
      fetchReservations();
    } catch (e) {
      alert(e.response?.data?.detail || "Action failed");
    }
  };

  const paginatedReservations = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return reservations.slice(start, start + itemsPerPage);
  }, [reservations, currentPage, itemsPerPage]);

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] lg:h-[calc(100vh-7.5rem)] gap-4 overflow-hidden">
      <div className="shrink-0">
        <h3 className="text-xl font-semibold text-gray-900 tracking-tight">
          Pending Reservations
        </h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Manage temporary stock holds for incoming orders
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-[#EAECEF] overflow-hidden">
        <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
          {loading ? (
            <LoadingScreen label="Loading reservations" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-[#FAFAFA] border-b border-[#EAECEF] text-[11px] uppercase font-medium text-gray-500 tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Status &amp; State</th>
                  <th className="px-6 py-3.5">Product Identity</th>
                  <th className="px-6 py-3.5">Reserved Quantity</th>
                  <th className="px-6 py-3.5">Timestamp</th>
                  <th className="px-6 py-3.5 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {paginatedReservations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                      No active reservations found.
                    </td>
                  </tr>
                ) : (
                  paginatedReservations.map((r) => (
                    <tr key={r.id} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                            r.status === "RESERVED"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : r.status === "CONFIRMED"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-gray-100 text-gray-500 border border-gray-200"
                          }`}
                        >
                          {r.status === "RESERVED" ? (
                            <Clock className="h-3 w-3" />
                          ) : r.status === "CONFIRMED" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <XCircle className="h-3 w-3" />
                          )}
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-900">
                            Product #{r.product_id}
                          </span>
                          <span className="text-[11px] text-gray-400 font-mono">
                            Internal Ref System
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900 tabular-nums">
                        {r.quantity} units
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs tabular-nums">
                        {new Date(r.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {r.status === "RESERVED" ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleAction(r.id, "confirm")}
                              className="px-3 py-1.5 bg-[#141517] text-white rounded-lg text-xs font-medium hover:bg-zinc-800 transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => handleAction(r.id, "release")}
                              className="px-3 py-1.5 text-rose-600 font-medium hover:bg-rose-50 rounded-lg text-xs transition-colors border border-[#EAECEF]"
                            >
                              Release
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-300 text-[11px] font-semibold">
                            LOCKED
                          </span>
                        )}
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
          totalItems={reservations.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(n) => {
            setItemsPerPage(n);
            setCurrentPage(1);
          }}
          itemLabel="reservations"
          loading={loading}
        />
      </div>
    </div>
  );
};

export default Reservations;
