import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { PortalProviders, LoadingScreen } from "./shared";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Inventory = lazy(() => import("./pages/Inventory"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const Movements = lazy(() => import("./pages/Movements"));
const Reservations = lazy(() => import("./pages/Reservations"));
const Apps = lazy(() => import("./pages/Apps"));
const Settings = lazy(() => import("./pages/Settings"));

function App() {
  return (
    <PortalProviders>
      <BrowserRouter basename="/inventory">
        <Suspense fallback={<LoadingScreen fullScreen label="Loading Inventory Portal" />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Routes>
                    <Route element={<MainLayout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/inventory" element={<Inventory />} />
                      <Route path="/inventory/:productId" element={<ProductDetailPage />} />
                      <Route path="/movements" element={<Movements />} />
                      <Route path="/reservations" element={<Reservations />} />
                      <Route path="/apps" element={<Apps />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </PortalProviders>
  );
}

export default App;
