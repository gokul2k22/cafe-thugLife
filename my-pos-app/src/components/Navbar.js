import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("employee");
    window.location.href = "#/login"; // ⬅️ Force redirect
  };
  return (
    <nav className="navbar">
      <Link to="/" className="nav-button">
        Home
      </Link>
      <Link to="/products" className="nav-button">
        Products
      </Link>
      <Link to="/orders" className="nav-button">
        Orders
      </Link>
      <Link to="/settings" className="nav-button">
        Settings
      </Link>

      <button onClick={handleLogout} className="nav-button logout-button">
        Logout
      </button>
    </nav>
  );
}

export default Navbar;
