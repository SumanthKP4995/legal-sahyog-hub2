import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Sidebar from "../components/ui/Sidebar.jsx";
import api from "../api/api.js";

export default function AdminDashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        totalProviders: 0,
        activeProviders: 0,
        verifiedProviders: 0,
        totalBookings: 0,
        completedBookings: 0,
        platformRevenue: 0
    });
    const [users, setUsers] = useState([]);
    const [providers, setProviders] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("dashboard");
    const [sectionLoading, setSectionLoading] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        loadDashboardData();
    }, [user, navigate]);

    useEffect(() => {
        if (activeSection !== "dashboard") {
            loadSectionData();
        }
    }, [activeSection]);

    const loadDashboardData = async () => {
        try {
            const statsRes = await api.get("/admin/stats");
            setStats(statsRes.data);

            // Load recent bookings
            const recentRes = await api.get("/admin/recent-bookings?limit=10");
            setRecentBookings(recentRes.data || []);
        } catch (error) {
            console.error("Error loading dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadSectionData = async () => {
        setSectionLoading(true);
        try {
            switch (activeSection) {
                case "users":
                    const usersRes = await api.get("/admin/users");
                    const usersData = usersRes.data || [];
                    // Ensure it's an array
                    setUsers(Array.isArray(usersData) ? usersData : []);
                    break;
                case "providers":
                    const providersRes = await api.get("/admin/providers");
                    const providersData = providersRes.data || [];
                    // Ensure it's an array
                    setProviders(Array.isArray(providersData) ? providersData : []);
                    break;
                case "bookings":
                    const bookingsRes = await api.get("/admin/bookings");
                    const bookingsData = bookingsRes.data || [];
                    // Ensure it's an array
                    setBookings(Array.isArray(bookingsData) ? bookingsData : []);
                    break;
                case "payments":
                    const paymentsRes = await api.get("/admin/payments");
                    setPayments(paymentsRes.data || []);
                    break;
            }
        } catch (error) {
            console.error(`Error loading ${activeSection} data:`, error);
        } finally {
            setSectionLoading(false);
        }
    };

    const handleUserStatusToggle = async (userId, currentStatus) => {
        try {
            await api.put(`/admin/users/${userId}/status`, { isActive: !currentStatus });
            loadSectionData();
            loadDashboardData(); // Refresh stats
        } catch (error) {
            console.error("Error updating user status:", error);
            alert("Failed to update user status");
        }
    };

    const handleProviderStatusToggle = async (providerId, currentStatus) => {
        try {
            await api.put(`/admin/providers/${providerId}/status`, { isActive: !currentStatus });
            loadSectionData();
            loadDashboardData(); // Refresh stats
        } catch (error) {
            console.error("Error updating provider status:", error);
            alert("Failed to update provider status");
        }
    };

    const handleProviderVerification = async (providerId, status) => {
        try {
            await api.put(`/admin/providers/${providerId}/verification`, { status });
            loadSectionData();
            loadDashboardData(); // Refresh stats
        } catch (error) {
            console.error("Error updating provider verification:", error);
            alert("Failed to update provider verification");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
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
        { href: "#dashboard", icon: "fas fa-tachometer-alt", label: "Dashboard", onClick: () => setActiveSection("dashboard") },
        { href: "#providers", icon: "fas fa-user-tie", label: "Providers", onClick: () => setActiveSection("providers") },
        { href: "#users", icon: "fas fa-users", label: "Users", onClick: () => setActiveSection("users") },
        { href: "#bookings", icon: "fas fa-calendar-alt", label: "Bookings", onClick: () => setActiveSection("bookings") },
        { href: "#payments", icon: "fas fa-credit-card", label: "Payments", onClick: () => setActiveSection("payments") }
    ];

    return (
        <div className="container-fluid" style={{ marginTop: "80px", backgroundColor: "#f0f4f8", minHeight: "calc(100vh - 80px)" }}>
            <Sidebar items={sidebarItems} variant="dark" />
            <div className="row">
                {/* Main Content */}
                <main className="col-12 px-md-4" style={{ paddingLeft: "3rem", paddingRight: "3rem", width: "100%" }}>
                    <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                        <h1 className="h2">Admin Dashboard</h1>
                        <div className="dropdown">
                            <button className="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                <i className="fas fa-user-shield me-1"></i>{user?.firstName || "Admin"}
                            </button>
                            <ul className="dropdown-menu">
                                <li><a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
                                    <i className="fas fa-sign-out-alt me-2"></i>Logout
                                </a></li>
                            </ul>
                        </div>
                    </div>

                    {activeSection === "dashboard" && (
                        <>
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
                                                        Total Users
                                                    </div>
                                                    <h3 className="mb-0 fw-bold">{stats.totalUsers || 0}</h3>
                                                    <small className="text-white-50">{stats.activeUsers || 0} active</small>
                                                </div>
                                                <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-users fa-lg"></i>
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
                                                        Active Providers
                                                    </div>
                                                    <h3 className="mb-0 fw-bold">{stats.activeProviders || 0}</h3>
                                                    <small className="text-white-50">{stats.verifiedProviders || 0} verified</small>
                                                </div>
                                                <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-user-tie fa-lg"></i>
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
                                                        Total Bookings
                                                    </div>
                                                    <h3 className="mb-0 fw-bold">{stats.totalBookings || 0}</h3>
                                                    <small className="text-white-50">{stats.completedBookings || 0} completed</small>
                                                </div>
                                                <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-calendar-alt fa-lg"></i>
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
                                                        Platform Revenue
                                                    </div>
                                                    <h3 className="mb-0 fw-bold">₹{stats.platformRevenue || 0}</h3>
                                                    <small className="text-white-50">Total revenue</small>
                                                </div>
                                                <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-rupee-sign fa-lg"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Activity */}
                            <div className="card shadow-lg border-0" style={{ borderRadius: "16px" }}>
                                <div className="card-header bg-primary text-white" style={{ borderRadius: "16px 16px 0 0", border: "none" }}>
                                    <h6 className="m-0 font-weight-bold">
                                        <i className="fas fa-clock me-2"></i>Recent Bookings
                                    </h6>
                                </div>
                                <div className="card-body">
                                    {recentBookings.length === 0 ? (
                                        <p className="text-muted mb-0">No recent bookings</p>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-hover">
                                                <thead>
                                                    <tr>
                                                        <th>ID</th>
                                                        <th>User</th>
                                                        <th>Provider</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {recentBookings.map((booking) => (
                                                        <tr key={booking.id}>
                                                            <td>#{booking.id}</td>
                                                            <td>{booking.user?.firstName} {booking.user?.lastName}</td>
                                                            <td>{booking.provider?.firstName} {booking.provider?.lastName}</td>
                                                            <td>{formatDate(booking.bookingDate)}</td>
                                                            <td>{booking.startTime} - {booking.endTime}</td>
                                                            <td>
                                                                <span className={`badge ${
                                                                    booking.status === "COMPLETED" ? "bg-success" :
                                                                    booking.status === "CONFIRMED" ? "bg-info" :
                                                                    booking.status === "PENDING" ? "bg-warning" :
                                                                    "bg-secondary"
                                                                }`}>
                                                                    {booking.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {activeSection === "users" && (
                        <div className="card shadow-lg border-0" style={{ borderRadius: "16px", backgroundColor: "#ffffff" }}>
                            <div className="card-header text-white" style={{ 
                                borderRadius: "16px 16px 0 0", 
                                border: "none",
                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                            }}>
                                <h6 className="m-0 font-weight-bold">
                                    <i className="fas fa-users me-2"></i>User Management
                                </h6>
                            </div>
                            <div className="card-body" style={{ backgroundColor: "#ffffff" }}>
                                {sectionLoading ? (
                                    <div className="text-center py-4">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : users.length === 0 ? (
                                    <p className="text-muted mb-0">No users found</p>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th>Phone</th>
                                                    <th>City</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Array.isArray(users) && users.length > 0 ? (
                                                    users.map((user) => (
                                                    <tr key={user.id}>
                                                        <td>#{user.id}</td>
                                                        <td>{user.firstName} {user.lastName}</td>
                                                        <td>{user.email}</td>
                                                        <td>{user.phone || "N/A"}</td>
                                                        <td>{user.city || "N/A"}</td>
                                                        <td>
                                                            <span className={`badge ${user.isActive ? "bg-success" : "bg-secondary"}`} style={{ 
                                                                padding: "0.5rem 1rem",
                                                                borderRadius: "8px",
                                                                fontSize: "0.85rem",
                                                                fontWeight: "600"
                                                            }}>
                                                                {user.isActive ? "Active" : "Inactive"}
                                                            </span>
                                                        </td>
                                                    <td style={{ width: "120px" }}>
                                                        <button
                                                            className={`btn btn-sm ${user.isActive ? "btn-warning" : "btn-success"}`}
                                                            onClick={() => handleUserStatusToggle(user.id, user.isActive)}
                                                            style={{ fontSize: "0.8rem", padding: "0.25rem 0.75rem" }}
                                                        >
                                                            {user.isActive ? "Deactivate" : "Activate"}
                                                        </button>
                                                    </td>
                                                    </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="7" className="text-center text-muted py-4">
                                                            <i className="fas fa-users fa-2x mb-2"></i>
                                                            <p className="mb-0">No users found</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeSection === "providers" && (
                        <div className="card shadow-sm border-0">
                            <div className="card-header bg-primary text-white">
                                <h6 className="m-0 font-weight-bold">
                                    <i className="fas fa-user-tie me-2"></i>Provider Management
                                </h6>
                            </div>
                            <div className="card-body">
                                {sectionLoading ? (
                                    <div className="text-center py-4">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : providers.length === 0 ? (
                                    <p className="text-muted mb-0">No providers found</p>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th>Bar Council #</th>
                                                    <th>Practice Area</th>
                                                    <th>Verification</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Array.isArray(providers) && providers.length > 0 ? (
                                                    providers.map((provider) => (
                                                        <tr key={provider.id}>
                                                        <td>#{provider.id}</td>
                                                        <td>{provider.firstName} {provider.lastName}</td>
                                                        <td>{provider.email}</td>
                                                        <td>{provider.barCouncilNumber || "N/A"}</td>
                                                        <td>{provider.practiceArea || "N/A"}</td>
                                                        <td>
                                                            <span className={`badge ${
                                                                provider.verificationStatus === "VERIFIED" ? "bg-success" :
                                                                provider.verificationStatus === "PENDING" ? "bg-warning" :
                                                                "bg-danger"
                                                            }`}>
                                                                {provider.verificationStatus || "PENDING"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`badge ${provider.isActive ? "bg-success" : "bg-secondary"}`}>
                                                                {provider.isActive ? "Active" : "Inactive"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="btn-group" role="group">
                                                                {provider.verificationStatus !== "VERIFIED" && (
                                                                    <button
                                                                        className="btn btn-sm btn-success"
                                                                        onClick={() => handleProviderVerification(provider.id, "VERIFIED")}
                                                                        title="Verify Provider"
                                                                    >
                                                                        <i className="fas fa-check"></i>
                                                                    </button>
                                                                )}
                                                                <button
                                                                    className={`btn btn-sm ${provider.isActive ? "btn-warning" : "btn-success"}`}
                                                                    onClick={() => handleProviderStatusToggle(provider.id, provider.isActive)}
                                                                    title={provider.isActive ? "Deactivate" : "Activate"}
                                                                >
                                                                    <i className={`fas ${provider.isActive ? "fa-ban" : "fa-check-circle"}`}></i>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="7" className="text-center text-muted py-4">
                                                            <i className="fas fa-users fa-2x mb-2"></i>
                                                            <p className="mb-0">No providers found</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeSection === "bookings" && (
                        <div className="card shadow-sm border-0">
                            <div className="card-header bg-primary text-white">
                                <h6 className="m-0 font-weight-bold">
                                    <i className="fas fa-calendar-alt me-2"></i>Booking Management
                                </h6>
                            </div>
                            <div className="card-body">
                                {sectionLoading ? (
                                    <div className="text-center py-4">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : bookings.length === 0 ? (
                                    <p className="text-muted mb-0">No bookings found</p>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>User</th>
                                                    <th>Provider</th>
                                                    <th>Service</th>
                                                    <th>Date</th>
                                                    <th>Time</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Array.isArray(bookings) && bookings.length > 0 ? (
                                                    bookings.map((booking) => (
                                                        <tr key={booking.id}>
                                                            <td>#{booking.id}</td>
                                                            <td>{booking.user?.firstName} {booking.user?.lastName}</td>
                                                            <td>{booking.provider?.firstName} {booking.provider?.lastName}</td>
                                                            <td>{booking.service?.name || booking.service?.title || "N/A"}</td>
                                                            <td>{formatDate(booking.bookingDate)}</td>
                                                            <td>{booking.startTime} - {booking.endTime}</td>
                                                            <td>
                                                                <span className={`badge ${
                                                                    booking.status === "COMPLETED" ? "bg-success" :
                                                                    booking.status === "CONFIRMED" ? "bg-info" :
                                                                    booking.status === "PENDING" ? "bg-warning" :
                                                                    booking.status === "CANCELLED" ? "bg-danger" :
                                                                    "bg-secondary"
                                                                }`}>
                                                                    {booking.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="7" className="text-center text-muted py-4">
                                                            <i className="fas fa-calendar-times fa-2x mb-2"></i>
                                                            <p className="mb-0">No bookings found</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeSection === "payments" && (
                        <div className="card shadow-sm border-0">
                            <div className="card-header bg-primary text-white">
                                <h6 className="m-0 font-weight-bold">
                                    <i className="fas fa-credit-card me-2"></i>Payment Management
                                </h6>
                            </div>
                            <div className="card-body">
                                {sectionLoading ? (
                                    <div className="text-center py-4">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : payments.length === 0 ? (
                                    <p className="text-muted mb-0">No payments found</p>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Booking ID</th>
                                                    <th>User</th>
                                                    <th>Provider</th>
                                                    <th>Amount</th>
                                                    <th>Platform Fee</th>
                                                    <th>Status</th>
                                                    <th>Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {payments.map((payment) => (
                                                    <tr key={payment.id}>
                                                        <td>#{payment.id}</td>
                                                        <td>#{payment.booking?.id || "N/A"}</td>
                                                        <td>{payment.user?.firstName} {payment.user?.lastName}</td>
                                                        <td>{payment.provider?.firstName} {payment.provider?.lastName}</td>
                                                        <td>₹{payment.amount || 0}</td>
                                                        <td>₹{payment.platformFee || 0}</td>
                                                        <td>
                                                            <span className={`badge ${
                                                                payment.paymentStatus === "SUCCESS" ? "bg-success" :
                                                                payment.paymentStatus === "PENDING" ? "bg-warning" :
                                                                payment.paymentStatus === "FAILED" ? "bg-danger" :
                                                                payment.paymentStatus === "REFUNDED" ? "bg-info" :
                                                                "bg-secondary"
                                                            }`}>
                                                                {payment.paymentStatus}
                                                            </span>
                                                        </td>
                                                        <td>{formatDateTime(payment.createdAt)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
