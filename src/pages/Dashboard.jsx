import React, { useState, useEffect } from "react";
import {
  Package,
  RefreshCcw,
  CalendarClock,
  AlertTriangle,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
  CheckCircle2,
  Box,
  Key,
} from "lucide-react";
import { inventoryService } from "../services/api";
import { Link } from "react-router-dom";
import { StatCard } from "../shared";

const STOCK_STATUS_STYLES = {
  OUT_OF_STOCK: {
    label: "Out of Stock",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    barClass: "bg-rose-500",
  },
  LOW_STOCK: {
    label: "Low Stock",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    barClass: "bg-amber-500",
  },
  HEALTHY: {
    label: "Healthy",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barClass: "bg-[#141517]",
  },
};

const MOVEMENT_STYLES = {
  IN: {
    label: "Stock In",
    prefix: "+",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Icon: ArrowDownLeft,
  },
  OUT: {
    label: "Stock Out",
    prefix: "-",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: ArrowUpRight,
  },
  ADJUST: {
    label: "Adjusted",
    prefix: "",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    Icon: SlidersHorizontal,
  },
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatMovementTime = (timestamp) => {
  if (!timestamp) return "";
  const normalized = timestamp.includes("T") ? timestamp : `${timestamp.replace(" ", "T")}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return timestamp;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("health");

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getStats();
      setStats(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 h-36 rounded-xl bg-gray-100 animate-pulse" />
          <div className="lg:col-span-7 h-36 rounded-xl bg-gray-100 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <StatCard key={i} title="" value="" loading />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="portal-h1">Inventory Overview</h1>
        <p className="portal-subtitle">
          Warehouse capacity, stock health, and reservation activity at a glance
        </p>
      </div>

      {/* Top Quick-Action Pastel Strip (Reference Image Top Row) */}
      <section className="space-y-3">
        <h2 className="portal-h2 text-gray-500">Warehouse Hub</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Link
            to="/inventory"
            className="lg:col-span-5 banner-pastel-lavender rounded-xl p-6 flex flex-col justify-between min-h-[144px] hover:border-gray-300 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/80 border border-[#EAECEF] flex items-center justify-center text-gray-700">
              <Box className="w-4 h-4" />
            </div>
            <div className="pt-4 flex items-end justify-between gap-3">
              <p className="text-sm font-medium text-gray-900 leading-snug">
                Manage SKUs, Stock Levels &amp; Variants Replenishment
              </p>
              <ArrowRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>
          </Link>

          <Link
            to="/apps"
            className="lg:col-span-7 banner-pastel-sand rounded-xl p-6 flex flex-col justify-between min-h-[144px] hover:border-gray-300 transition-colors group"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Connect Storefronts &amp; Reservations API
                </h2>
                <p className="text-xs text-gray-600 mt-1 max-w-md">
                  Generate API credentials for automated stock deductions, holds, and barcode warehouse sync.
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/75 border border-[#E6D7B7] flex items-center justify-center text-gray-800 shrink-0">
                <Key className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-900">
              <span>Manage API Keys</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* Editorial Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            Warehouse Stock &amp; Movement Metrics
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time SKU counts, active holds, and low-stock threshold alerts.
          </p>
        </div>
        <Link
          to="/inventory"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#141517] text-white text-xs font-medium rounded-lg hover:bg-zinc-800 transition-colors self-start sm:self-auto"
        >
          <span>Open Inventory</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Products"
          value={(stats?.total_products ?? 0).toLocaleString()}
          icon={Box}
          subtitle="Registered catalog SKUs"
        />
        <StatCard
          title="Pending Resv"
          value={(stats?.pending_reservations ?? 0).toLocaleString()}
          icon={CalendarClock}
          subtitle="Active stock holds"
        />
        <StatCard
          title="Movements (24h)"
          value={(stats?.movements_24h ?? 0).toLocaleString()}
          icon={RefreshCcw}
          subtitle="Inbound & outbound events"
        />
        <StatCard
          title="Low Stock Items"
          value={(stats?.low_stock_count ?? 0).toLocaleString()}
          icon={AlertTriangle}
          subtitle="Below alert threshold"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Inventory Health & Stock Breakdown */}
        <div className="lg:col-span-8 bg-white border border-[#EAECEF] rounded-xl overflow-hidden flex flex-col min-h-[340px]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EAECEF]">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Package className="text-gray-500 w-4 h-4" />
                Stock Health & Breakdown
              </h3>
              <div className="inline-flex items-center bg-[#F4F5F6] p-0.5 rounded-lg border border-[#EAECEF]">
                {[
                  { id: "health", label: "All Stock" },
                  {
                    id: "attention",
                    label: `Needs Attention (${stats?.attention_items?.length || 0})`,
                  },
                  { id: "movements", label: "Recent Activity" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      activeTab === tab.id
                        ? "bg-white text-gray-900 shadow-xs"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <Link
              to={activeTab === "movements" ? "/movements" : "/inventory"}
              className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1 group"
            >
              {activeTab === "movements" ? "View All Movements" : "Manage Inventory"}
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Warehouse Unit & Valuation Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAECEF] bg-[#FAFAFA] border-b border-[#EAECEF]">
            <div className="px-4 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
                On Hand
              </p>
              <p className="text-sm font-semibold text-gray-900 tabular-nums mt-0.5">
                {(stats?.total_units ?? 0).toLocaleString()} units
              </p>
            </div>
            <div className="px-4 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
                Available
              </p>
              <p className="text-sm font-semibold text-emerald-700 tabular-nums mt-0.5">
                {(stats?.available_units ?? 0).toLocaleString()} units
              </p>
            </div>
            <div className="px-4 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
                Reserved
              </p>
              <p
                className={`text-sm font-semibold tabular-nums mt-0.5 ${
                  (stats?.reserved_units ?? 0) > 0 ? "text-amber-700" : "text-gray-700"
                }`}
              >
                {(stats?.reserved_units ?? 0).toLocaleString()} units
              </p>
            </div>
            <div className="px-4 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
                Est. Stock Value
              </p>
              <p className="text-sm font-semibold text-gray-900 tabular-nums mt-0.5">
                {formatCurrency(stats?.total_stock_value)}
              </p>
            </div>
          </div>

          <div className="flex-1 p-5">
            {activeTab === "movements" ? (
              stats?.recent_movements?.length > 0 ? (
                <div className="divide-y divide-[#EAECEF]">
                  {stats.recent_movements.map((move) => {
                    const style = MOVEMENT_STYLES[move.type] || MOVEMENT_STYLES.ADJUST;
                    const Icon = style.Icon;
                    return (
                      <div
                        key={move.id}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${style.badgeClass}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {move.product_name}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              <span className="font-mono">{move.sku || "NO-SKU"}</span>
                              {move.reference_id ? ` · Ref: ${move.reference_id}` : ""}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${style.badgeClass}`}
                          >
                            {style.prefix}
                            {move.quantity.toLocaleString()}
                          </span>
                          <p className="text-[11px] text-gray-400 mt-0.5 tabular-nums">
                            {formatMovementTime(move.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <RefreshCcw className="h-8 w-8 text-gray-300 mb-2" />
                  <p className="text-gray-500 text-sm font-medium">
                    No stock movements logged yet.
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Receipts, shipments, and manual adjustments will appear here.
                  </p>
                </div>
              )
            ) : (() => {
              const items =
                activeTab === "attention"
                  ? stats?.attention_items || []
                  : stats?.stock_distribution || [];

              if (items.length === 0) {
                return activeTab === "attention" ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2" />
                    <p className="text-gray-700 text-sm font-medium">
                      All tracked SKUs are above alert thresholds.
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      Zero low-stock or out-of-stock items right now.
                    </p>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10">
                    <Package className="h-8 w-8 text-gray-300 mb-2" />
                    <p className="text-gray-400 text-sm">
                      No stock data available yet.
                    </p>
                  </div>
                );
              }

              const maxQty = Math.max(...items.map((d) => d.quantity || 0), 1);

              return (
                <div className="space-y-4">
                  {items.map((item) => {
                    const statusStyle =
                      STOCK_STATUS_STYLES[item.status] || STOCK_STATUS_STYLES.HEALTHY;
                    const available = item.available ?? item.quantity ?? 0;
                    const reserved = item.reserved ?? 0;
                    const totalQty = item.quantity ?? 0;
                    const totalPct = Math.min((totalQty / maxQty) * 100, 100);
                    const availWithinBar =
                      totalQty > 0 ? Math.min((available / totalQty) * 100, 100) : 0;

                    return (
                      <div key={item.product_id || item.name} className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-medium text-gray-900 truncate">
                              {item.name}
                            </span>
                            {item.sku && (
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#F4F5F6] text-gray-600 border border-[#EAECEF] shrink-0">
                                {item.sku}
                              </span>
                            )}
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${statusStyle.badgeClass}`}
                            >
                              {statusStyle.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs tabular-nums shrink-0">
                            <span className="text-gray-700 font-semibold">
                              {available.toLocaleString()} avail
                              {reserved > 0 ? (
                                <span className="text-amber-700 font-medium">
                                  {" "}
                                  · {reserved.toLocaleString()} res
                                </span>
                              ) : null}
                            </span>
                            <span className="text-gray-400">
                              / {totalQty.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="h-2 w-full bg-[#F4F5F6] rounded-full overflow-hidden">
                          <div
                            className="h-full flex rounded-full overflow-hidden transition-all duration-700 ease-out"
                            style={{ width: `${totalPct}%` }}
                          >
                            <div
                              className={`h-full ${statusStyle.barClass}`}
                              style={{ width: `${availWithinBar}%` }}
                            />
                            {reserved > 0 && (
                              <div
                                className="h-full bg-amber-300"
                                style={{ width: `${100 - availWithinBar}%` }}
                              />
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-gray-500 tabular-nums">
                          <span>
                            Alert threshold: {item.threshold ?? 10} units
                          </span>
                          <span>
                            {item.share_pct ?? 0}% of warehouse ·{" "}
                            {formatCurrency(item.stock_value)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Status / Infrastructure */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#EAECEF] rounded-xl p-5">
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
              Infrastructure
            </h3>
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">API Engine</span>
                <span className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Database Relay</span>
                <span className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Cleanup Loop</span>
                <span className="text-xs font-medium text-amber-600 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                  Every 5m
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EAECEF] rounded-xl p-5 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-gray-900">Stock Movements</h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Audit every inbound, outbound, and manual adjustment.
              </p>
            </div>
            <Link
              to="/movements"
              className="px-3 py-1.5 border border-[#EAECEF] rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shrink-0"
            >
              Ledger
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
