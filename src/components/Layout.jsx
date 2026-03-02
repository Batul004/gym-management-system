import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const role = localStorage.getItem("role");

  return (
    <div className="d-flex">
      <Sidebar role={role} collapsed={collapsed} />
      <div className="flex-grow-1" 
      style={{
    marginLeft: collapsed ? "80px" : "250px"
  }}>
        <Navbar toggleSidebar={() => setCollapsed(!collapsed)} />
        <div className="p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Layout;