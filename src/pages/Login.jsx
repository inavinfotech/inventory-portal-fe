import React from "react";
import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import api from "../services/api";
import { LoginView, setStoredAuth } from "../shared";

const Login = () => {
  const navigate = useNavigate();

  const handleSubmit = async ({ email, password }) => {
    const res = await api.post("/auth/login", { email, password });
    const data = res.data;
    if (data.access_token) {
      setStoredAuth(data.access_token, data.user || { email, role: "admin" });
      navigate("/dashboard");
    }
  };

  return (
    <LoginView
      portalName="Central Inventory Portal"
      subtitle="SKU Catalog, Stock Ledger & Reservation Gateway"
      icon={Package}
      onSubmit={handleSubmit}
    />
  );
};

export default Login;
