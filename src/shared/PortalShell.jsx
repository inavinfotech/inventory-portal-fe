import React, { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronRight,
  Key,
  Layers,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeContext";

function getInitials(user) {
  const name = user?.full_name || user?.name || user?.email || "AD";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return String(name).slice(0, 2).toUpperCase();
}

export function PortalShell({
  portalName = "PORTAL",
  portalSubtitle = "CONTROL CENTER",
  systemTitle = "Portal Management",
  portalIcon: PortalIcon = Layers,
  navGroups = [],
  user = null,
  onLogout,
  notifications = null,
  headerActions = null,
  appsPath = "/apps",
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const userMenuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const displayName = user?.full_name || user?.name || user?.email?.split("@")[0] || "Admin";
  const displayEmail = user?.email || "Session Active";
  const displayRole =
    user?.role ||
    (Array.isArray(user?.roles) && user.roles[0]?.name) ||
    (Array.isArray(user?.roles) && user.roles[0]) ||
    "Admin";

  const hasAppsRoute = navGroups.some((g) => g?.items?.some((i) => i.to === appsPath));

  const sidebarContent = (
    <div className="portal-sidebar flex flex-col h-full bg-white border-r border-[#EAECEF] text-[#141517] select-none">
      {/* Brand Lockup */}
      <div
        className={`h-14 flex items-center border-b border-[#EAECEF] shrink-0 ${
          collapsed ? "lg:px-2 lg:justify-center px-4 justify-between" : "px-4 justify-between"
        }`}
      >
        <button
          type="button"
          onClick={() => collapsed && setCollapsed(false)}
          title={collapsed ? `Expand ${portalName}` : portalName}
          className={`flex items-center gap-2.5 min-w-0 ${
            collapsed ? "lg:cursor-pointer" : "cursor-default"
          }`}
        >
          <div className="w-7 h-7 rounded-lg bg-[#141517] text-white flex items-center justify-center shrink-0">
            <PortalIcon className="w-4 h-4" strokeWidth={1.75} />
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight text-left">
              <div className="text-[14px] font-bold tracking-tight text-[#141517] truncate">
                {portalName}
              </div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="hidden lg:flex p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Minimalist 3-Group Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4 custom-scrollbar">
        {navGroups
          .filter((g) => g && Array.isArray(g.items) && g.items.length > 0)
          .map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                          isActive
                            ? "bg-[#F4F5F6] text-[#141517] font-semibold"
                            : "text-zinc-600 font-medium hover:text-[#141517] hover:bg-[#F4F5F6]/70"
                        } ${collapsed ? "justify-center" : ""}`
                      }
                    >
                      {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
      </nav>

      {/* Bottom Minimalist User Row */}
      <div className="p-3 border-t border-[#EAECEF] shrink-0">
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen((o) => !o)}
            className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#F4F5F6] transition-colors ${
              collapsed ? "justify-center" : "justify-between"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-md bg-[#EEF2FF] text-[#141517] text-[11px] font-bold flex items-center justify-center shrink-0 border border-[#E2E8F0]">
                {getInitials(user)}
              </div>
              {!collapsed && (
                <div className="min-w-0 text-left leading-tight">
                  <div className="text-[12.5px] font-semibold text-[#141517] truncate">
                    {displayName}
                  </div>
                  <div className="text-[10.5px] text-zinc-400 truncate font-mono">
                    {displayEmail}
                  </div>
                </div>
              )}
            </div>
            {!collapsed && <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />}
          </button>

          {userMenuOpen && (
            <div className="portal-card absolute bottom-full left-0 mb-2 w-56 bg-white rounded-xl border border-[#EAECEF] shadow-lg z-50 p-1.5">
              <div className="px-2.5 py-2 border-b border-[#EAECEF] mb-1">
                <div className="text-xs font-semibold text-[#141517] truncate">{displayName}</div>
                <div className="text-[11px] text-zinc-500 truncate">{displayEmail}</div>
                <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#F4F5F6] text-[10px] font-semibold text-zinc-700">
                  {displayRole}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 hover:bg-[#F4F5F6] transition-colors"
              >
                {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const notifCount = notifications?.count ?? notifications?.items?.length ?? 0;

  return (
    <div className="portal-canvas flex h-screen overflow-hidden bg-white text-[#141517]">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 transform transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 print:hidden ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white">
        <header className="portal-header h-14 bg-white border-b border-[#EAECEF] px-4 lg:px-8 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-zinc-600 hover:bg-[#F4F5F6]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                className="hidden lg:flex p-1.5 rounded-lg text-zinc-500 hover:text-[#141517] hover:bg-[#F4F5F6] transition-colors"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}

            <h1 className="text-sm font-semibold text-[#141517] truncate">
              {systemTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {headerActions}

            {hasAppsRoute && (
              <button
                type="button"
                onClick={() => navigate(appsPath)}
                className="p-2 rounded-lg text-zinc-500 hover:text-[#141517] hover:bg-[#F4F5F6] transition-colors"
                title="Apps & API Keys"
                aria-label="Apps & API Keys"
              >
                <Key className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}

            {notifications && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2 rounded-lg text-zinc-500 hover:text-[#141517] hover:bg-[#F4F5F6] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" strokeWidth={1.75} />
                  {notifCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
                  )}
                </button>
                {notifOpen && (
                  <div className="portal-card absolute right-0 mt-2 w-80 bg-white rounded-xl border border-[#EAECEF] shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-[#EAECEF] flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                        Alerts ({notifCount})
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#EAECEF]">
                      {notifCount === 0 ? (
                        <div className="p-4 text-xs text-zinc-500 text-center">
                          {notifications.emptyText || "All caught up"}
                        </div>
                      ) : (
                        notifications.items.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              n.onClick?.();
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-[#FAFAFA] transition-colors"
                          >
                            <div className="text-xs font-medium text-[#141517]">{n.title}</div>
                            {n.subtitle && (
                              <div className="text-[11px] text-zinc-500 mt-0.5">{n.subtitle}</div>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-zinc-500 hover:text-[#141517] hover:bg-[#F4F5F6] transition-colors"
              aria-label="Toggle color theme"
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8 custom-scrollbar">
          <div className="w-full">{children || <Outlet />}</div>
        </main>
      </div>
    </div>
  );
}
