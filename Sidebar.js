import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { to: "/dashboard",  icon: "◉", label: "Dashboard" },
  { to: "/transactions", icon: "↕", label: "Transactions" },
  { to: "/transfer",   icon: "→", label: "Transfer" },
  { to: "/search",     icon: "✦", label: "AI Search" },
  { to: "/assistant",  icon: "◈", label: "AI Assistant" },
  { to: "/profile",    icon: "○", label: "Profile" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>◆ NeoBank</h1>
        <span>AI Banking Platform</span>
      </div>

      <nav className="sidebar-nav">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        {user?.role === "admin" && (
          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <span className="nav-icon">⚙</span>
            <span>Admin</span>
          </NavLink>
        )}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-user-name">{user?.name}</div>
          <div className="sidebar-user-email">{user?.email}</div>
        </div>
        <button
          className="btn btn-outline"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
