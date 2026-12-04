import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarClock,
  Key,
  LayoutDashboard,
  Package,
  RefreshCcw,
  Settings,
} from "lucide-react";
import { inventoryService } from "../services/api";
import {
  clearStoredAuth,
  getStoredUser,
  invalidatePortalQueries,
  PortalShell,
  usePortalQuery,
} from "../shared";

const MainLayout = () => {
  const navigate = useNavigate();
  const user = getStoredUser();

  const { data: lowStockItems = [] } = usePortalQuery(
    "inventory-low-stock",
    async () => (await inventoryService.getLowStock()).data || [],
    { staleTime: 45000, refetchInterval: 60000 }
  );

  useEffect(() => {
    const onStockUpdated = () => invalidatePortalQueries("inventory-low-stock");
    window.addEventListener("stock-updated", onStockUpdated);
    return () => window.removeEventListener("stock-updated", onStockUpdated);
  }, []);

  const handleLogout = () => {
    clearStoredAuth();
    navigate("/login");
  };

  const navGroups = [
    {
      label: "Overview",
      items: [{ label: "Dashboard", to: "/dashboard", icon: LayoutDashboard }],
    },
    {
      label: "Operations",
      items: [
        { label: "Products & Stock", to: "/inventory", icon: Package },
        { label: "Movements", to: "/movements", icon: RefreshCcw },
        { label: "Reservations", to: "/reservations", icon: CalendarClock },
      ],
    },
    {
      label: "Platform",
      items: [
        { label: "Apps & API Keys", to: "/apps", icon: Key },
        { label: "Settings", to: "/settings", icon: Settings },
      ],
    },
  ];

  const notifications = {
    count: lowStockItems.length,
    emptyText: "All SKU stock levels are healthy.",
    items: lowStockItems.map((item) => ({
      id: `${item.product_id}-${item.variant_id || "base"}`,
      title: `${item.name} (${item.sku})`,
      subtitle: `Remaining: ${item.current_quantity} (Threshold: ${item.threshold})`,
      onClick: () => navigate(`/inventory/${item.product_id}`),
    })),
  };

  return (
    <PortalShell
      portalName="CENTRAL INVENTORY"
      portalSubtitle="STOCK & SKU PORTAL"
      systemTitle="Inventory Management System"
      portalIcon={Package}
      navGroups={navGroups}
      user={user}
      onLogout={handleLogout}
      notifications={notifications}
      versionLabel="Portal Inventory v2.0"
    />
  );
};

export default MainLayout;
