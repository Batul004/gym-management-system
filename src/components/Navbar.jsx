import React from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../firebase/auth";

const Navbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const handleLogout = async () => {
    await logoutUser();
    localStorage.removeItem("role");
    navigate("/");
  };

  const handleProfile = () => {
    if (role === "admin") {
      navigate("/admin/profile");
    } else {
      navigate("/member/profile");
    }
  };

  const handleSettings = () => {
    if (role === "admin") {
      navigate("/admin/settings");
    } else {
      navigate("/member/settings");
    }
  };

  return (
    <nav className="navbar navbar-dark bg-dark px-3 shadow-sm">
      
      {/* Sidebar Toggle */}
      <button
        className="btn btn-outline-light me-3"
        onClick={toggleSidebar}
      >
        <i className="bi bi-list"></i>
      </button>

      {/* Title */}
      <h5 className="text-white mb-0 fw-semibold">
        Gym Management System
      </h5>

      {/* Right Side */}
      <div className="ms-auto">
        <div className="dropdown">
          <button
            className="btn btn-outline-light dropdown-toggle d-flex align-items-center"
            data-bs-toggle="dropdown"
          >
            <i className="bi bi-person-circle me-2 fs-5"></i>
            {role === "admin" ? "Admin" : "Member"}
          </button>

          <ul className="dropdown-menu dropdown-menu-end shadow">
            <li>
              <button
                className="dropdown-item"
                onClick={handleProfile}
              >
                <i className="bi bi-person me-2"></i>
                My Profile
              </button>
            </li>

            <li>
              <button
                className="dropdown-item"
                onClick={handleSettings}
              >
                <i className="bi bi-gear me-2"></i>
                Settings
              </button>
            </li>

            <li>
              <hr className="dropdown-divider" />
            </li>

            <li>
              <button
                className="dropdown-item text-danger"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-2"></i>
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;