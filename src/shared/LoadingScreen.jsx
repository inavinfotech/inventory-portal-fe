import React from "react";
import { PortalLogo } from "./PortalLogo";

/**
 * Unified minimalist loading state for Suspense route transitions,
 * session checks, and in-page/table loading panels.
 */
export function LoadingScreen({
  label = "Loading",
  sublabel = "Please wait a moment...",
  fullScreen = false,
  compact = false,
  className = "",
}) {
  if (compact) {
    return (
      <div
        className={`flex items-center justify-center gap-2.5 py-8 text-zinc-500 ${className}`}
        role="status"
        aria-live="polite"
      >
        <span className="w-4 h-4 rounded-full border-2 border-[#EAECEF] border-t-[#141517] animate-spin shrink-0" />
        <span className="text-xs font-medium text-zinc-600">{label}</span>
      </div>
    );
  }

  return (
    <div
      className={`${
        fullScreen
          ? "portal-canvas min-h-screen w-full bg-[#FAFAFA]"
          : "h-full min-h-[320px] w-full"
      } flex flex-col items-center justify-center px-4 select-none ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="portal-card bg-white border border-[#EAECEF] rounded-xl px-6 py-5 flex items-center gap-4 max-w-xs w-full justify-center">
        <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
          <span className="absolute inset-0 rounded-full border-2 border-[#EAECEF]" />
          <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#141517] animate-spin" />
          <PortalLogo className="w-4 h-4 text-[#141517]" strokeWidth={2.1} />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#141517] tracking-tight leading-snug truncate">
            {label}
          </p>
          {sublabel && (
            <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
              {sublabel}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

