import React, { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Edit2,
  Eye,
  EyeOff,
  Globe,
  Key,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useToast } from "./ToastContext";
import { useConfirm } from "./ConfirmContext";

export function ApiKeysManager({
  title = "Apps & API Keys",
  subtitle = "Manage client applications, API credentials, allowed domains, and integration settings.",
  apps = [],
  loading = false,
  apiBaseUrl = "",
  sampleEndpoint = "/api/v1/health",
  supportsMode = true,
  supportsDomains = true,
  supportsWebhook = false,
  supportsRotate = true,
  supportsEdit = true,
  extraFields = [],
  onCreateApp,
  onUpdateApp,
  onRotateSecret,
  onToggleStatus,
  onToggleMode,
  onDeleteApp,
}) {
  const toast = useToast();
  const confirm = useConfirm();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [revealData, setRevealData] = useState(null);
  const [docsOpen, setDocsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    is_live_mode: false,
    allowed_domains: "*",
    webhook_url: "",
    webhook_secret: "",
  });

  const resetForm = () => {
    const initial = {
      name: "",
      description: "",
      is_live_mode: false,
      allowed_domains: "*",
      webhook_url: "",
      webhook_secret: "",
    };
    extraFields.forEach((f) => {
      initial[f.key] = f.defaultValue ?? "";
    });
    setForm(initial);
  };

  const openCreate = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEdit = (app) => {
    const next = {
      name: app.name || "",
      description: app.description || "",
      is_live_mode: Boolean(app.is_live_mode),
      allowed_domains: app.allowed_domains || "*",
      webhook_url: app.webhook_url || "",
      webhook_secret: "",
    };
    extraFields.forEach((f) => {
      next[f.key] = app[f.key] ?? f.defaultValue ?? "";
    });
    setForm(next);
    setEditingApp(app);
  };

  const copyText = async (value, id) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      const created = await onCreateApp(form);
      setCreateOpen(false);
      if (created?.api_secret || created?.client_id || created?.api_key) {
        setRevealData({
          name: created.name || form.name,
          api_key: created.api_key || created.client_id,
          api_secret: created.api_secret,
          webhook_secret: created.webhook_secret,
        });
      }
      toast.success("Application registered");
    } catch (err) {
      toast.error(err?.response?.data?.detail || err?.message || "Failed to register app");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingApp || !onUpdateApp) return;
    setSubmitting(true);
    try {
      await onUpdateApp(editingApp, form);
      setEditingApp(null);
      toast.success("Application updated");
    } catch (err) {
      toast.error(err?.response?.data?.detail || err?.message || "Failed to update app");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRotate = async (app) => {
    if (!onRotateSecret) return;
    const ok = await confirm({
      title: "Rotate API Secret",
      message: `Regenerating the secret for "${app.name}" will immediately invalidate the previous secret. Continue?`,
      confirmLabel: "Rotate Secret",
      variant: "danger",
    });
    if (!ok) return;
    try {
      const res = await onRotateSecret(app);
      setRevealData({
        name: app.name,
        api_key: res?.api_key || res?.client_id || app.api_key || app.client_id,
        api_secret: res?.api_secret || res?.new_secret,
      });
      toast.success("API secret rotated");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to rotate secret");
    }
  };

  const handleDelete = async (app) => {
    if (!onDeleteApp) return;
    const ok = await confirm({
      title: "Revoke Application",
      message: `Revoking "${app.name}" disables its API credentials permanently. Continue?`,
      confirmLabel: "Revoke App",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await onDeleteApp(app);
      toast.success("Application revoked");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to revoke app");
    }
  };

  const resolvedBase = apiBaseUrl || window.location.origin;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium tracking-tight text-[#141517]">{title}</h2>
          <p className="text-sm text-zinc-500 mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDocsOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#EAECEF] bg-white text-[13px] font-medium text-[#141517] hover:bg-[#F4F5F6] transition-colors"
          >
            <Code2 className="w-4 h-4" strokeWidth={1.75} />
            Integration Guide
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141517] text-white text-[13px] font-medium hover:bg-[#27272a] transition-colors"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            Register App
          </button>
        </div>
      </div>

      {docsOpen && (
        <div className="banner-pastel-lavender rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#141517]">
              <ShieldCheck className="w-4 h-4" />
              M2M Authentication Headers
            </div>
            <button
              type="button"
              onClick={() => setDocsOpen(false)}
              className="text-zinc-500 hover:text-[#141517]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-zinc-600">
            Pass both <code className="font-mono font-semibold">X-API-Key</code> and{" "}
            <code className="font-mono font-semibold">X-API-Secret</code> from your backend
            service.
          </p>
          <pre className="text-xs font-mono bg-[#141517] text-zinc-100 p-3.5 rounded-lg overflow-x-auto">
{`curl -X GET "${resolvedBase}${sampleEndpoint}" \\
  -H "X-API-Key: app_your_key_here" \\
  -H "X-API-Secret: your_secret_here"`}
          </pre>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-white border border-[#EAECEF] animate-pulse" />
          ))}
        </div>
      ) : apps.length === 0 ? (
        <div className="portal-card bg-white rounded-xl border border-dashed border-zinc-300 p-10 text-center">
          <Key className="w-7 h-7 text-zinc-400 mx-auto mb-2" strokeWidth={1.5} />
          <div className="text-sm font-medium text-[#141517]">No applications registered</div>
          <p className="text-xs text-zinc-500 mt-1">
            Register an application to generate an API Key and Secret for external services.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {apps.map((app) => {
            const keyVal = app.api_key || app.client_id || "";
            const isActive = app.is_active !== false && app.status !== "disabled";
            return (
              <div
                key={app.id ?? keyVal}
                className="portal-card bg-white rounded-xl border border-[#EAECEF] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[15px] font-semibold text-[#141517] truncate">
                          {app.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-zinc-100 text-zinc-600 border-zinc-200"
                          }`}
                        >
                          {isActive ? "Active" : "Disabled"}
                        </span>
                        {supportsMode && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                              app.is_live_mode
                                ? "bg-[#141517] text-white border-[#141517]"
                                : "bg-[#FAF0DC] text-zinc-800 border-[#E8D8B5]"
                            }`}
                          >
                            {app.is_live_mode ? "LIVE" : "SANDBOX"}
                          </span>
                        )}
                      </div>
                      {app.description && (
                        <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{app.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {supportsEdit && onUpdateApp && (
                        <button
                          type="button"
                          onClick={() => openEdit(app)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-[#141517] hover:bg-[#F4F5F6]"
                          title="Edit application"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      {supportsRotate && onRotateSecret && (
                        <button
                          type="button"
                          onClick={() => handleRotate(app)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-[#141517] hover:bg-[#F4F5F6]"
                          title="Rotate API secret"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                      {onDeleteApp && (
                        <button
                          type="button"
                          onClick={() => handleDelete(app)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Revoke application"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#FAFAFA] rounded-lg p-3 space-y-2 border border-[#EAECEF]">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-zinc-500">API Key</span>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <code className="font-mono text-[#141517] truncate">{keyVal}</code>
                        <button
                          type="button"
                          onClick={() => copyText(keyVal, `key-${app.id ?? keyVal}`)}
                          className="text-zinc-400 hover:text-[#141517] shrink-0"
                          title="Copy API key"
                        >
                          {copiedId === `key-${app.id ?? keyVal}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-zinc-500">API Secret</span>
                      <span className="font-mono text-zinc-400">•••••••••••••••• (hashed)</span>
                    </div>
                    {supportsDomains && (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-zinc-500 inline-flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Domains
                        </span>
                        <span className="font-mono text-zinc-700 truncate">
                          {app.allowed_domains || "*"}
                        </span>
                      </div>
                    )}
                    {supportsWebhook && app.webhook_url && (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-zinc-500">Webhook</span>
                        <span className="font-mono text-zinc-700 truncate">{app.webhook_url}</span>
                      </div>
                    )}
                  </div>
                </div>

                {(onToggleStatus || (supportsMode && onToggleMode)) && (
                  <div className="pt-2.5 border-t border-[#EAECEF] flex items-center justify-between gap-2 text-xs">
                    {onToggleStatus && (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(app)}
                        className="px-3 py-1.5 rounded-lg font-medium border border-[#EAECEF] text-[#141517] hover:bg-[#F4F5F6] transition-colors"
                      >
                        {isActive ? "Disable Key" : "Enable Key"}
                      </button>
                    )}
                    {supportsMode && onToggleMode && (
                      <button
                        type="button"
                        onClick={() => onToggleMode(app)}
                        className="px-3 py-1.5 rounded-lg font-medium border border-[#EAECEF] text-[#141517] hover:bg-[#F4F5F6] transition-colors"
                      >
                        Switch to {app.is_live_mode ? "Sandbox" : "Live"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {(createOpen || editingApp) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <form
            onSubmit={editingApp ? handleEditSubmit : handleCreateSubmit}
            className="portal-card bg-white rounded-xl border border-[#EAECEF] shadow-xl max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#141517]">
                {editingApp ? `Edit ${editingApp.name}` : "Register New Application"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false);
                  setEditingApp(null);
                }}
                className="p-1 rounded-lg text-zinc-400 hover:text-[#141517]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Application Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Storefront BFF"
                className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-lg focus:outline-none focus:border-[#141517]"
              />
            </div>

            {supportsDomains && (
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Allowed Domains (comma-separated or *)
                </label>
                <input
                  type="text"
                  value={form.allowed_domains}
                  onChange={(e) => setForm((f) => ({ ...f, allowed_domains: e.target.value }))}
                  placeholder="https://store.example.com, *"
                  className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-lg font-mono focus:outline-none focus:border-[#141517]"
                />
              </div>
            )}

            {supportsWebhook && (
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Webhook URL
                  </label>
                  <input
                    type="url"
                    value={form.webhook_url}
                    onChange={(e) => setForm((f) => ({ ...f, webhook_url: e.target.value }))}
                    placeholder="https://api.example.com/webhooks/portal"
                    className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-lg focus:outline-none focus:border-[#141517]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Webhook Signing Secret {editingApp ? "(leave blank to keep)" : "(optional)"}
                  </label>
                  <input
                    type="text"
                    value={form.webhook_secret}
                    onChange={(e) => setForm((f) => ({ ...f, webhook_secret: e.target.value }))}
                    placeholder="Auto-generated if left blank"
                    className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-lg font-mono focus:outline-none focus:border-[#141517]"
                  />
                </div>
              </div>
            )}

            {extraFields.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <select
                    value={form[field.key] ?? ""}
                    onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-lg"
                  >
                    <option value="">Default</option>
                    {(field.options || []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type || "text"}
                    value={form[field.key] ?? ""}
                    onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    placeholder={field.placeholder || ""}
                    className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-lg"
                  />
                )}
              </div>
            ))}

            {supportsMode && (
              <label className="flex items-center gap-2.5 text-sm text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_live_mode}
                  onChange={(e) => setForm((f) => ({ ...f, is_live_mode: e.target.checked }))}
                  className="rounded border-zinc-300 text-[#141517]"
                />
                <span>Enable Live / Production mode</span>
              </label>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false);
                  setEditingApp(null);
                }}
                className="px-4 py-2 rounded-lg border border-[#EAECEF] text-sm font-medium text-zinc-700 hover:bg-[#F4F5F6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#141517] text-white text-sm font-medium hover:bg-[#27272a] disabled:opacity-50"
              >
                {submitting ? "Saving..." : editingApp ? "Save Changes" : "Generate API Key"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* One-Time Secret Reveal Modal */}
      {revealData && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
          <div className="portal-card bg-white rounded-xl border border-[#EAECEF] shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#141517]">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-base font-semibold">Credentials Ready — {revealData.name}</h3>
            </div>
            <p className="banner-pastel-sand text-xs text-zinc-800 rounded-lg p-3">
              Copy and store your <strong>API Secret</strong> securely now. It will not be shown
              again after you close this modal.
            </p>
            <div className="space-y-2.5">
              <CredentialBox
                label="API Key (X-API-Key)"
                value={revealData.api_key}
                onCopy={() => copyText(revealData.api_key, "reveal-key")}
                copied={copiedId === "reveal-key"}
              />
              {revealData.api_secret && (
                <CredentialBox
                  label="API Secret (X-API-Secret)"
                  value={revealData.api_secret}
                  onCopy={() => copyText(revealData.api_secret, "reveal-secret")}
                  copied={copiedId === "reveal-secret"}
                />
              )}
              {revealData.webhook_secret && (
                <CredentialBox
                  label="Webhook Secret"
                  value={revealData.webhook_secret}
                  onCopy={() => copyText(revealData.webhook_secret, "reveal-wh")}
                  copied={copiedId === "reveal-wh"}
                />
              )}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setRevealData(null)}
                className="px-4 py-2 rounded-lg bg-[#141517] text-white text-sm font-medium hover:bg-[#27272a]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CredentialBox({ label, value, onCopy, copied }) {
  const [visible, setVisible] = useState(true);
  return (
    <div className="bg-[#FAFAFA] border border-[#EAECEF] rounded-lg p-3">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
        {label}
      </div>
      <div className="flex items-center gap-2">
        <code className="flex-1 font-mono text-xs text-[#141517] break-all">
          {visible ? value : "•".repeat(Math.min(32, value.length))}
        </code>
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="p-1 text-zinc-400 hover:text-[#141517]"
          aria-label="Toggle secret visibility"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="p-1 text-zinc-400 hover:text-[#141517]"
          aria-label="Copy credential"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
