import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
/* ADMIN */
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ManageMembers from "./pages/Admin/ManageMembers";
import CreateBill from "./pages/Admin/CreateBill";
import SupplementStore from "./pages/Admin/SupplementStore";
import DietPlans from "./pages/Admin/DietPlans";
import PaymentsReport from "./pages/Admin/PaymentsReport";

/* MEMBER */
import MemberDashboard from "./pages/Member/MemberDashboard";
import ViewBills from "./pages/Member/ViewBills";
import ViewSupplements from "./pages/Member/ViewSupplements";
import ViewDietPlans from "./pages/Member/ViewDietPlans";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* AUTH */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="members" element={<ManageMembers />} />
          <Route path="bills" element={<CreateBill />} />
          <Route path="store" element={<SupplementStore />} />
          <Route path="diet" element={<DietPlans />} />
          <Route path="payments" element={<PaymentsReport />} />
        </Route>

        {/* MEMBER ROUTES */}
        <Route
          path="/member"
          element={
            <ProtectedRoute allowedRole="member">
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<MemberDashboard />} />
          <Route path="bills" element={<ViewBills />} />
          <Route path="supplements" element={<ViewSupplements />} />
          <Route path="diet" element={<ViewDietPlans />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;