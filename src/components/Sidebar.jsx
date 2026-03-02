import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { logoutUser } from "../firebase/auth";

const Sidebar = ({ role, collapsed }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/");
  };

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Title */}
      <div className="sidebar-title">
        {collapsed ? "🏋️" : "🏋️ GYM Panel"}
      </div>

      {/* ================= ADMIN ================= */}
      {role === "admin" && (
        <>
          <NavLink to="/admin" end className="sidebar-link">
            <i className="bi bi-speedometer2"></i>
            <span>Dashboard</span>
          </NavLink>


          <NavLink to="/admin/members" className="sidebar-link">
            <i className="bi bi-people"></i>
            <span>Manage Members</span>
          </NavLink>

          <NavLink to="/admin/bills" className="sidebar-link">
            <i className="bi bi-receipt"></i>
            <span>Create Bills</span>
          </NavLink>

          <NavLink to="/admin/store" className="sidebar-link">
            <i className="bi bi-bag-check"></i>
            <span>Supplements</span>
          </NavLink>

          <NavLink to="/admin/diet" className="sidebar-link">
            <i className="bi bi-heart-pulse"></i>
            <span>Diet Plans</span>
          </NavLink>

          <NavLink to="/admin/payments" className="sidebar-link">
            <i className="bi bi-bar-chart"></i>
            <span>Payments Report</span>
          </NavLink>
        </>
      )}

      {/* ================= MEMBER ================= */}
      {role === "member" && (
        <>
          <NavLink to="/member" end className="sidebar-link">
            <i className="bi bi-house-door"></i>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/member/bills" className="sidebar-link">
            <i className="bi bi-receipt"></i>
            <span>My Bills</span>
          </NavLink>

          <NavLink to="/member/supplements" className="sidebar-link">
            <i className="bi bi-cart"></i>
            <span>Supplements</span>
          </NavLink>

          <NavLink to="/member/diet" className="sidebar-link">
            <i className="bi bi-egg-fried"></i>
            <span>Diet Plans</span>
          </NavLink>
        </>
      )}

      {/* Logout */}
      <div className="mt-auto">
        <button
          onClick={handleLogout}
          className="btn btn-danger w-100 mt-4 d-flex align-items-center justify-content-center"
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;