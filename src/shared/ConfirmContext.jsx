import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  const confirm = useCallback((options) => {
    const opts =
      typeof options === "string"
        ? { title: "Confirm Action", message: options }
        : options || {};
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        title: opts.title || "Confirm Action",
        message: opts.message || "Are you sure you want to proceed?",
        confirmLabel: opts.confirmLabel || "Confirm",
        cancelLabel: opts.cancelLabel || "Cancel",
        variant: opts.variant || "danger",
      });
    });
  }, []);

  const handleClose = (result) => {
    setDialog(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="portal-card bg-white rounded-xl border border-[#EAECEF] shadow-xl max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    dialog.variant === "danger"
                      ? "bg-rose-50 text-rose-600"
                      : "bg-[#F4F5F6] text-[#141517]"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-[#141517]">{dialog.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => handleClose(false)}
                className="text-zinc-400 hover:text-[#141517] p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-zinc-600 leading-relaxed">{dialog.message}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleClose(false)}
                className="px-4 py-2 rounded-lg border border-[#EAECEF] text-sm font-medium text-zinc-700 hover:bg-[#F4F5F6] transition-colors"
              >
                {dialog.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => handleClose(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${
                  dialog.variant === "danger"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-[#141517] hover:bg-[#27272a]"
                }`}
              >
                {dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    return (opts) =>
      Promise.resolve(
        window.confirm(typeof opts === "string" ? opts : opts?.message || "Confirm?")
      );
  }
  return ctx;
}
