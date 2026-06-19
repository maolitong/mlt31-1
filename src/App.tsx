
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import SponsorPay from "@/pages/SponsorPay";
import SponsorSuccess from "@/pages/SponsorSuccess";
import Login from "@/pages/admin/Login";
import Dashboard from "@/pages/admin/Dashboard";
import Tiers from "@/pages/admin/Tiers";
import Orders from "@/pages/admin/Orders";
import Messages from "@/pages/admin/Messages";
import Export from "@/pages/admin/Export";
import ApiKeys from "@/pages/admin/ApiKeys";
import Webhooks from "@/pages/admin/Webhooks";
import AdminLayout from "@/components/AdminLayout";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sponsor/pay" element={<SponsorPay />} />
        <Route path="/sponsor/success" element={<SponsorSuccess />} />
        <Route path="/admin/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="tiers" element={<Tiers />} />
            <Route path="orders" element={<Orders />} />
            <Route path="messages" element={<Messages />} />
            <Route path="export" element={<Export />} />
            <Route path="api-keys" element={<ApiKeys />} />
            <Route path="webhooks" element={<Webhooks />} />
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-cream-50">
              <div className="text-center">
                <h1 className="font-display text-6xl font-bold text-forest-700 mb-4">404</h1>
                <p className="text-warmgray-500 mb-6">页面不存在</p>
                <a href="/" className="btn-primary">返回首页</a>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}
