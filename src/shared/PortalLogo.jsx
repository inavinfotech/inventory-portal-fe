import React from "react";

export function PortalLogo({ className = "w-4 h-4", strokeWidth = 2 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 20V11a7 7 0 0 1 14 0v9" />
      <path d="M9 20v-7a3 3 0 0 1 6 0v7" />
      <circle cx="12" cy="13" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PortalLogoBadge({ size = "md", className = "" }) {
  const boxClass =
    size === "lg"
      ? "w-10 h-10 rounded-xl"
      : size === "sm"
        ? "w-7 h-7 rounded-lg"
        : "w-8 h-8 rounded-lg";
  const iconClass =
    size === "lg" ? "w-5 h-5" : size === "sm" ? "w-4 h-4" : "w-4 h-4";

  return (
    <div
      className={`${boxClass} bg-[#141517] text-white flex items-center justify-center shrink-0 ${className}`}
    >
      <PortalLogo className={iconClass} />
    </div>
  );
}

