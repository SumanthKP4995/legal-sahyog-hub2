import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Sidebar({ items, variant = "light" }) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const location = useLocation();

    useEffect(() => {
        // Sidebar is now overlay, no need to adjust content margin
    }, [isCollapsed]);

    const isActive = (path) => {
        if (path === "#dashboard" && location.pathname.includes("dashboard")) {
            return true;
        }
        return location.pathname === path || location.pathname.includes(path);
    };

    const sidebarStyles = {
        light: {
            background: "#f8f9fa",
            textColor: "#333",
            activeBg: "rgba(13, 110, 253, 0.1)",
            activeText: "#0d6efd",
            hoverBg: "rgba(0, 0, 0, 0.05)"
        },
        dark: {
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            textColor: "white",
            activeBg: "rgba(255, 255, 255, 0.2)",
            activeText: "white",
            hoverBg: "rgba(255, 255, 255, 0.1)"
        }
    };

    const style = sidebarStyles[variant] || sidebarStyles.light;

    return (
        <>
            {/* Toggle Button */}
            <button
                className="btn btn-primary position-fixed"
                onClick={() => setIsCollapsed(!isCollapsed)}
                style={{
                    top: "90px",
                    left: isCollapsed ? "10px" : "250px",
                    zIndex: 1001,
                    borderRadius: "50%",
                    width: "40px",
                    height: "40px",
                    padding: 0,
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                }}
                title={isCollapsed ? "Show Sidebar" : "Hide Sidebar"}
            >
                <i className={`fas fa-${isCollapsed ? "chevron-right" : "chevron-left"}`}></i>
            </button>

            {/* Sidebar */}
            <nav
                className={`sidebar ${isCollapsed ? "collapsed" : ""}`}
                style={{
                    background: variant === "dark" ? style.background : style.background,
                    minHeight: "calc(100vh - 80px)",
                    paddingTop: "20px",
                    position: "fixed",
                    top: "80px",
                    left: isCollapsed ? "-250px" : "0",
                    width: "250px",
                    zIndex: 1000,
                    transition: "all 0.3s ease",
                    boxShadow: variant === "dark" ? "2px 0 10px rgba(0,0,0,0.1)" : "2px 0 8px rgba(0,0,0,0.08)",
                    overflowY: "auto",
                    overflowX: "hidden"
                }}
            >
                <ul className="nav flex-column px-3">
                    {items.map((item, index) => (
                        <li key={index} className="nav-item mb-2">
                            {item.to ? (
                                <Link
                                    className="nav-link"
                                    to={item.to}
                                    onClick={item.onClick}
                                    style={{
                                        color: isActive(item.to) ? style.activeText : style.textColor,
                                        backgroundColor: isActive(item.to) ? style.activeBg : "transparent",
                                        borderRadius: "10px",
                                        padding: "12px 16px",
                                        fontWeight: isActive(item.to) ? "600" : "500",
                                        transition: "all 0.2s ease",
                                        textDecoration: "none",
                                        display: "flex",
                                        alignItems: "center"
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isActive(item.to)) {
                                            e.currentTarget.style.backgroundColor = style.hoverBg;
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isActive(item.to)) {
                                            e.currentTarget.style.backgroundColor = "transparent";
                                        }
                                    }}
                                >
                                    <i className={`${item.icon} me-3`} style={{ width: "20px", textAlign: "center" }}></i>
                                    {!isCollapsed && <span>{item.label}</span>}
                                </Link>
                            ) : (
                                <a
                                    className="nav-link"
                                    href={item.href || "#"}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        if (item.onClick) item.onClick();
                                    }}
                                    style={{
                                        color: isActive(item.href) ? style.activeText : style.textColor,
                                        backgroundColor: isActive(item.href) ? style.activeBg : "transparent",
                                        borderRadius: "10px",
                                        padding: "12px 16px",
                                        fontWeight: isActive(item.href) ? "600" : "500",
                                        transition: "all 0.2s ease",
                                        textDecoration: "none",
                                        display: "flex",
                                        alignItems: "center",
                                        cursor: "pointer"
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isActive(item.href)) {
                                            e.currentTarget.style.backgroundColor = style.hoverBg;
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isActive(item.href)) {
                                            e.currentTarget.style.backgroundColor = "transparent";
                                        }
                                    }}
                                >
                                    <i className={`${item.icon} me-3`} style={{ width: "20px", textAlign: "center" }}></i>
                                    {!isCollapsed && <span>{item.label}</span>}
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Overlay for mobile */}
            {!isCollapsed && (
                <div
                    className="d-md-none"
                    style={{
                        position: "fixed",
                        top: "80px",
                        left: "250px",
                        right: 0,
                        bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        zIndex: 999
                    }}
                    onClick={() => setIsCollapsed(true)}
                />
            )}
        </>
    );
}

