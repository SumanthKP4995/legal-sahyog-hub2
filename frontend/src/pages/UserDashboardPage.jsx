import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Sidebar from "../components/ui/Sidebar.jsx";
import api from "../api/api.js";

export default function UserDashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalBookings: 0,
        completedSessions: 0,
        activeSubscriptions: 0,
        totalSpent: 0
    });
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        loadDashboardData();
    }, [user, navigate]);

    const loadDashboardData = async () => {
        try {
            // Load user stats and bookings
            const [statsRes, bookingsRes] = await Promise.all([
                api.get("/user/dashboard/stats"),
                api.get("/user/bookings")
            ]);
            
            if (statsRes.data) {
                setStats({
                    totalBookings: statsRes.data.totalBookings || 0,
                    completedSessions: statsRes.data.completedSessions || 0,
                    activeSubscriptions: statsRes.data.activeSubscriptions || 0,
                    totalSpent: statsRes.data.totalSpent || 0
                });
            }

            const bookingsData = bookingsRes.data || [];
            // Sort by date (most recent first)
            bookingsData.sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt) : new Date(a.bookingDate || 0);
                const dateB = b.createdAt ? new Date(b.createdAt) : new Date(b.bookingDate || 0);
                return dateB - dateA;
            });
            setBookings(bookingsData);
        } catch (error) {
            console.error("Error loading dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            return new Date(dateString).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "short",
                day: "numeric"
            });
        } catch (e) {
            return dateString;
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    const sidebarItems = [
        { to: "/dashboard/user", icon: "fas fa-tachometer-alt", label: "Dashboard" },
        { to: "/my-bookings", icon: "fas fa-calendar-alt", label: "My Bookings" },
        { to: "/services", icon: "fas fa-search", label: "Find Services" },
        { href: "#subscriptions", icon: "fas fa-credit-card", label: "Subscriptions" },
        { href: "#profile", icon: "fas fa-user", label: "Profile" }
    ];

    return (
        <div className="container-fluid" style={{ marginTop: "80px", backgroundColor: "#f0f4f8", minHeight: "calc(100vh - 80px)" }}>
            <Sidebar items={sidebarItems} variant="light" />
            <div className="row">
                {/* Main Content */}
                <main className="col-12 px-md-4" style={{ paddingLeft: "3rem", paddingRight: "3rem", width: "100%" }}>
                    <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                        <h1 className="h2">Dashboard</h1>
                        <div className="dropdown">
                            <button className="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                <i className="fas fa-user me-1"></i>{user?.firstName || "User"}
                            </button>
                            <ul className="dropdown-menu">
                                <li><a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
                                    <i className="fas fa-sign-out-alt me-2"></i>Logout
                                </a></li>
                            </ul>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="row mb-4 g-4">
                        <div className="col-xl-3 col-md-6">
                            <div className="card shadow-lg border-0 h-100" style={{ 
                                borderRadius: "16px",
                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                color: "white",
                                transition: "transform 0.3s ease"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="text-white-50 small text-uppercase mb-2" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>
                                                Total Bookings
                                            </div>
                                            <div className="h3 mb-0 fw-bold">{stats.totalBookings}</div>
                                        </div>
                                        <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                             style={{ width: "60px", height: "60px" }}>
                                            <i className="fas fa-calendar fa-2x"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-3 col-md-6">
                            <div className="card shadow-lg border-0 h-100" style={{ 
                                borderRadius: "16px",
                                background: "linear-gradient(135deg, #28a745 0%, #20c997 100%)",
                                color: "white",
                                transition: "transform 0.3s ease"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="text-white-50 small text-uppercase mb-2" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>
                                                Completed Sessions
                                            </div>
                                            <div className="h3 mb-0 fw-bold">{stats.completedSessions}</div>
                                        </div>
                                        <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                             style={{ width: "60px", height: "60px" }}>
                                            <i className="fas fa-check-circle fa-2x"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-3 col-md-6">
                            <div className="card shadow-lg border-0 h-100" style={{ 
                                borderRadius: "16px",
                                background: "linear-gradient(135deg, #17a2b8 0%, #138496 100%)",
                                color: "white",
                                transition: "transform 0.3s ease"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="text-white-50 small text-uppercase mb-2" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>
                                                Active Subscriptions
                                            </div>
                                            <div className="h3 mb-0 fw-bold">{stats.activeSubscriptions}</div>
                                        </div>
                                        <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                             style={{ width: "60px", height: "60px" }}>
                                            <i className="fas fa-credit-card fa-2x"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-3 col-md-6">
                            <div className="card shadow-lg border-0 h-100" style={{ 
                                borderRadius: "16px",
                                background: "linear-gradient(135deg, #ffc107 0%, #ff9800 100%)",
                                color: "white",
                                transition: "transform 0.3s ease"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="text-white-50 small text-uppercase mb-2" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>
                                                Total Spent
                                            </div>
                                            <div className="h3 mb-0 fw-bold">₹{stats.totalSpent}</div>
                                        </div>
                                        <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                             style={{ width: "60px", height: "60px" }}>
                                            <i className="fas fa-rupee-sign fa-2x"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Bookings and Quick Actions */}
                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="card shadow-lg border-0 mb-4" style={{ borderRadius: "16px" }}>
                                <div className="card-header bg-primary text-white py-3" style={{ borderRadius: "16px 16px 0 0", border: "none" }}>
                                    <h6 className="m-0 font-weight-bold">
                                        <i className="fas fa-calendar-alt me-2"></i>Recent Bookings
                                    </h6>
                                </div>
                                <div className="card-body">
                                    {bookings.length === 0 ? (
                                        <div className="text-center py-4">
                                            <i className="fas fa-calendar-times fa-3x text-muted mb-3"></i>
                                            <p className="text-muted mb-0">No bookings found</p>
                                            <Link to="/services" className="btn btn-primary mt-3">
                                                <i className="fas fa-search me-2"></i>Find Services
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-hover">
                                                <thead>
                                                    <tr>
                                                        <th>Service</th>
                                                        <th>Provider</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Status</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {bookings.slice(0, 5).map((booking) => (
                                                        <tr key={booking.id}>
                                                            <td>{booking.service?.name || booking.service?.title || "N/A"}</td>
                                                            <td>
                                                                {booking.provider?.firstName || ""} {booking.provider?.lastName || ""}
                                                            </td>
                                                            <td>{formatDate(booking.bookingDate)}</td>
                                                            <td>
                                                                {booking.startTime ? `${booking.startTime} - ${booking.endTime || ""}` : "N/A"}
                                                            </td>
                                                            <td>
                                                                <span className={`badge ${
                                                                    booking.status === "COMPLETED" ? "bg-success" :
                                                                    booking.status === "CONFIRMED" ? "bg-info" :
                                                                    booking.status === "PENDING" ? "bg-warning" :
                                                                    booking.status === "CANCELLED" ? "bg-danger" :
                                                                    "bg-secondary"
                                                                }`}>
                                                                    {booking.status || "PENDING"}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                {booking.status === "CONFIRMED" && (
                                                                    <Link 
                                                                        to={`/video-consultation?bookingId=${booking.id}`} 
                                                                        className="btn btn-sm btn-primary"
                                                                    >
                                                                        <i className="fas fa-video me-1"></i>Join Call
                                                                    </Link>
                                                                )}
                                                                {booking.status === "PENDING" && (
                                                                    <span className="text-muted small">Waiting for confirmation</span>
                                                                )}
                                                                {booking.status === "COMPLETED" && (
                                                                    <Link 
                                                                        to={`/feedback?bookingId=${booking.id}`} 
                                                                        className="btn btn-sm btn-outline-success"
                                                                    >
                                                                        <i className="fas fa-star me-1"></i>Review
                                                                    </Link>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {bookings.length > 5 && (
                                                <div className="text-center mt-3">
                                                    <Link to="/booking" className="btn btn-outline-primary">
                                                        View All Bookings ({bookings.length})
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="card shadow-lg border-0 mb-4" style={{ borderRadius: "16px" }}>
                                <div className="card-header bg-primary text-white py-3" style={{ borderRadius: "16px 16px 0 0", border: "none" }}>
                                    <h6 className="m-0 font-weight-bold">
                                        <i className="fas fa-bolt me-2"></i>Quick Actions
                                    </h6>
                                </div>
                                <div className="card-body p-4">
                                    <div className="d-grid gap-3">
                                        <Link to="/services" className="btn btn-primary btn-lg" style={{ borderRadius: "10px" }}>
                                            <i className="fas fa-search me-2"></i>Find Legal Services
                                        </Link>
                                        <Link to="/services" className="btn btn-outline-primary btn-lg" style={{ borderRadius: "10px" }}>
                                            <i className="fas fa-calendar-plus me-2"></i>Book New Session
                                        </Link>
                                        <Link to="/legal-literacy" className="btn btn-outline-success btn-lg" style={{ borderRadius: "10px" }}>
                                            <i className="fas fa-book me-2"></i>Legal Literacy
                                        </Link>
                                        <Link to="/video-consultation" className="btn btn-outline-danger btn-lg" style={{ borderRadius: "10px" }}>
                                            <i className="fas fa-video me-2"></i>Video Consultation
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
