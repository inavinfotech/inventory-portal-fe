import React from "react";

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  loading = false,
}) {
  return (
    <div className="portal-card bg-white rounded-xl border border-[#EAECEF] p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-medium text-zinc-500">{title}</div>
          {loading ? (
            <div className="mt-2.5 h-7 w-20 rounded-md bg-zinc-100 animate-pulse" />
          ) : (
            <div className="mt-1.5 text-2xl font-semibold tracking-tight text-[#141517] tabular-nums truncate">
              {value}
            </div>
          )}
          {subtitle && <div className="mt-1 text-[11px] text-zinc-400 truncate">{subtitle}</div>}
        </div>
        {Icon && (
          <div className="p-2 rounded-lg bg-[#F4F5F6] text-[#141517] shrink-0">
            <Icon className="w-4 h-4" strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
}
