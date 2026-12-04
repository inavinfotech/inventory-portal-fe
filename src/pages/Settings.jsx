import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Barcode, Key, Save, Shield } from "lucide-react";
import api from "../services/api";
import { invalidatePortalQueries, usePortalQuery, useToast } from "../shared";
import {
  generateProductSku,
  generateVariantSku,
  getSkuConfig,
  saveSkuConfig,
} from "../utils/skuGenerator";

const SettingsPage = () => {
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const { data: serverSettings, loading } = usePortalQuery(
    "inventory-settings",
    async () => (await api.get("/settings")).data,
    { staleTime: 30000 }
  );

  const [skuConfig, setSkuConfig] = useState(getSkuConfig());
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [reservationTtl, setReservationTtl] = useState(30);

  useEffect(() => {
    if (serverSettings) {
      setSkuConfig((prev) => ({
        ...prev,
        template: serverSettings.sku_template || prev.template,
        prefix: serverSettings.sku_prefix || prev.prefix,
        randomDigits: Number(serverSettings.sku_random_digits ?? prev.randomDigits ?? 6),
      }));
      setLowStockThreshold(Number(serverSettings.low_stock_threshold ?? 10));
      setReservationTtl(Number(serverSettings.reservation_ttl_minutes ?? 30));
    }
  }, [serverSettings]);

  const previewProductSku = generateProductSku("T-Shirt", skuConfig);
  const previewVariantSku = generateVariantSku(
    previewProductSku,
    { Size: "Small", Color: "Red" },
    skuConfig
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/settings", {
        sku_template: skuConfig.template,
        sku_prefix: skuConfig.prefix,
        sku_random_digits: Number(skuConfig.randomDigits || 6),
        low_stock_threshold: Number(lowStockThreshold),
        reservation_ttl_minutes: Number(reservationTtl),
      });
      saveSkuConfig(skuConfig);
      invalidatePortalQueries("inventory-settings");
      toast.success("Inventory settings persisted to database");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Portal Settings</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          DB-persisted SKU generation rules, low-stock thresholds, and reservation TTLs.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="portal-card bg-white rounded-xl border border-[#EAECEF] p-6 space-y-5 w-full"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
          <Barcode className="w-5 h-5 text-primary-600" />
          <h3 className="text-base font-semibold text-gray-900">Automated SKU & Stock Rules</h3>
        </div>

        {loading ? (
          <div className="h-44 rounded-xl bg-gray-100 animate-pulse" />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Product SKU Template
                </label>
                <input
                  type="text"
                  value={skuConfig.template || ""}
                  onChange={(e) => setSkuConfig((c) => ({ ...c, template: e.target.value }))}
                  placeholder="{PREFIX}-{NAME}-{NUMBERS}"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  SKU Prefix
                </label>
                <input
                  type="text"
                  value={skuConfig.prefix || ""}
                  onChange={(e) => setSkuConfig((c) => ({ ...c, prefix: e.target.value }))}
                  placeholder="SVP"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Default Low-Stock Alert Threshold
                </label>
                <input
                  type="number"
                  min={0}
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Stale Reservation Expiry (minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  value={reservationTtl}
                  onChange={(e) => setReservationTtl(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-xs space-y-1">
              <div className="font-semibold text-gray-700">Live SKU Preview</div>
              <div className="font-mono text-gray-600">
                Product: <strong className="text-gray-900">{previewProductSku}</strong>
              </div>
              <div className="font-mono text-gray-600">
                Variant: <strong className="text-gray-900">{previewVariantSku}</strong>
              </div>
            </div>
          </>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      <div className="portal-card bg-white rounded-xl border border-[#EAECEF] p-5 flex items-center justify-between gap-4 w-full">
        <div className="flex items-center gap-3">
          <Key className="w-5 h-5 text-primary-600" />
          <div>
            <div className="text-sm font-semibold text-gray-900">
              API Keys have moved to Apps & API Keys
            </div>
            <div className="text-xs text-gray-500">
              Register client apps, rotate secrets, and view M2M headers under Platform → Apps & API Keys.
            </div>
          </div>
        </div>
        <Link
          to="/apps"
          className="px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 shrink-0"
        >
          Open Apps & API Keys
        </Link>
      </div>
    </div>
  );
};

export default SettingsPage;
