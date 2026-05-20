import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Navbar() {
    const { user, logout } = useAuth();
    const nav = useNavigate();

    const onLogout = () => {
        logout();
        nav("/login");
    };

    const getDashboardPath = () => {
        if (!user) return "/login";
        // Check user role from token or user object
        const role = user?.role || localStorage.getItem("role");
        if (role?.includes("ADMIN")) return "/dashboard/admin";
        if (role?.includes("PROVIDER")) return "/dashboard/provider";
        return "/dashboard/user";
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark shadow-sm" style={{ 
            position: "fixed", 
            top: 0, 
            left: 0, 
            right: 0, 
            zIndex: 1000,
            backgroundColor: "#1a237e",
            padding: "1rem 0"
        }}>
            <div className="container">
                <Link className="navbar-brand d-flex align-items-center" to="/" style={{ color: "white" }}>
                    <i className="fas fa-balance-scale me-2" style={{ fontSize: "1.5rem" }}></i>
                    <span className="fw-bold" style={{ fontSize: "1.25rem" }}>Legal Sahyog Hub</span>
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav ms-auto align-items-center">
                        <li className="nav-item">
                            <Link className="nav-link" to="/" style={{ color: "white", fontWeight: "500" }}>Home</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/services" style={{ color: "white", fontWeight: "500" }}>Services</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/legal-literacy" style={{ color: "white", fontWeight: "500" }}>Legal Literacy</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/about" style={{ color: "white", fontWeight: "500" }}>About</Link>
                        </li>
                        {!user ? (
                            <>
                                <li className="nav-item ms-3">
                                    <Link className="nav-link" to="/login" style={{ color: "white", fontWeight: "500" }}>
                                        → Login
                                    </Link>
                                </li>
                                <li className="nav-item ms-2">
                                    <Link className="btn btn-light btn-sm text-primary" to="/register" style={{ 
                                        fontWeight: "600",
                                        padding: "0.5rem 1rem",
                                        borderRadius: "6px"
                                    }}>
                                        + Register
                                    </Link>
                                </li>
                            </>
                        ) : (
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown">
                                    <i className="fas fa-user me-1"></i>
                                    {user?.firstName || "User"}
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    <li>
                                        <Link className="dropdown-item" to={getDashboardPath()}>
                                            <i className="fas fa-tachometer-alt me-2"></i>Dashboard
                                        </Link>
                                    </li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); onLogout(); }}>
                                            <i className="fas fa-sign-out-alt me-2"></i>Logout
                                        </a>
                                    </li>
                                </ul>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}
