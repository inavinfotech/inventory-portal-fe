import React, { useState, useEffect } from "react";
import {
  Package,
  RefreshCcw,
  CalendarClock,
  AlertTriangle,
  ArrowRight,
  Box,
  Key,
} from "lucide-react";
import { inventoryService } from "../services/api";
import { Link } from "react-router-dom";
import { StatCard } from "../shared";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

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
        {/* Stock Distribution */}
        <div className="lg:col-span-8 bg-white border border-[#EAECEF] rounded-xl overflow-hidden flex flex-col min-h-[320px]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAECEF]">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Package className="text-gray-500 w-4 h-4" />
              Stock Distribution
            </h3>
            <Link
              to="/inventory"
              className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1 group"
            >
              Manage Inventory
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="flex-1 p-5">
            {stats?.stock_distribution?.length > 0 ? (
              <div className="space-y-4">
                {stats.stock_distribution.map((item, idx) => {
                  const maxQty = Math.max(
                    ...stats.stock_distribution.map((d) => d.quantity),
                    1
                  );
                  const percentage = (item.quantity / maxQty) * 100;

                  return (
                    <div key={idx}>
                      <div className="flex justify-between items-end mb-1.5">
                        <span className="text-sm font-medium text-gray-800 truncate max-w-[70%]">
                          {item.name}
                        </span>
                        <span className="text-xs font-medium text-gray-500 tabular-nums">
                          {item.quantity.toLocaleString()} units
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#F4F5F6] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#141517] rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-10">
                <Package className="h-8 w-8 text-gray-300 mb-2" />
                <p className="text-gray-400 text-sm">
                  No stock data available yet.
                </p>
              </div>
            )}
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
