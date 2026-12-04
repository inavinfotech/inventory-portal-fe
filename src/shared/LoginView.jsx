import React, { useState } from "react";
import { Layers, Lock, Mail, Eye, EyeOff } from "lucide-react";

export function LoginView({
  portalName = "Portal",
  subtitle = "Sign in to manage operations & API integrations",
  icon: Icon = Layers,
  onSubmit,
  authModeHint,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({ email: email.trim(), password });
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-[#EAECEF] p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-10 h-10 rounded-lg bg-[#141517] text-white flex items-center justify-center">
            <Icon className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[#141517]">{portalName}</h1>
          <p className="text-sm text-zinc-500">{subtitle}</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@svarp.org"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#EAECEF] rounded-lg focus:outline-none focus:border-[#141517]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPwd ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2 text-sm border border-[#EAECEF] rounded-lg focus:outline-none focus:border-[#141517]"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#141517]"
                aria-label="Toggle password visibility"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#141517] text-white text-sm font-medium hover:bg-[#27272a] disabled:opacity-50 transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {authModeHint && (
          <div className="text-center text-[11px] text-zinc-400">{authModeHint}</div>
        )}
      </div>
    </div>
  );
}
