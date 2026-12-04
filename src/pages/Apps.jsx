import React from "react";
import api from "../services/api";
import { ApiKeysManager, invalidatePortalQueries, usePortalQuery } from "../shared";

const Apps = () => {
  const { data: apps = [], loading } = usePortalQuery(
    "inventory-apps",
    async () => (await api.get("/apps")).data,
    { staleTime: 30000 }
  );

  const handleCreateApp = async (form) => {
    const res = await api.post("/apps", {
      name: form.name,
      is_active: true,
      is_live_mode: Boolean(form.is_live_mode),
      allowed_domains: form.allowed_domains || "*",
    });
    invalidatePortalQueries("inventory-apps");
    return res.data;
  };

  const handleUpdateApp = async (app, form) => {
    await api.put(`/apps/${app.id}`, {
      name: form.name,
      is_live_mode: Boolean(form.is_live_mode),
      allowed_domains: form.allowed_domains || "*",
    });
    invalidatePortalQueries("inventory-apps");
  };

  const handleToggleStatus = async (app) => {
    await api.put(`/apps/${app.id}`, { is_active: !app.is_active });
    invalidatePortalQueries("inventory-apps");
  };

  const handleToggleMode = async (app) => {
    await api.put(`/apps/${app.id}`, { is_live_mode: !app.is_live_mode });
    invalidatePortalQueries("inventory-apps");
  };

  const handleRotateSecret = async (app) => {
    const res = await api.post(`/apps/${app.id}/regenerate-secret`);
    invalidatePortalQueries("inventory-apps");
    return res.data;
  };

  const handleDeleteApp = async (app) => {
    await api.delete(`/apps/${app.id}`);
    invalidatePortalQueries("inventory-apps");
  };

  return (
    <ApiKeysManager
      title="Apps & API Keys"
      subtitle="Manage M2M credentials for external order and storefront services."
      apps={apps}
      loading={loading}
      apiBaseUrl={import.meta.env.VITE_API_URL || "http://localhost:5002/api/v1"}
      sampleEndpoint="/products/"
      supportsMode={true}
      supportsDomains={true}
      supportsWebhook={false}
      supportsRotate={true}
      supportsEdit={true}
      onCreateApp={handleCreateApp}
      onUpdateApp={handleUpdateApp}
      onToggleStatus={handleToggleStatus}
      onToggleMode={handleToggleMode}
      onRotateSecret={handleRotateSecret}
      onDeleteApp={handleDeleteApp}
    />
  );
};

export default Apps;

