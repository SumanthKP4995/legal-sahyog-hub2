import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function ProviderDashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalBookings: 0,
        completedSessions: 0,
        averageRating: 0,
        totalEarnings: 0
    });
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("dashboard");
    const [provider, setProvider] = useState(null);
    const [services, setServices] = useState([]);
    const [showServiceForm, setShowServiceForm] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [serviceFormData, setServiceFormData] = useState({
        title: "",
        description: "",
        price: "",
        durationMinutes: 60,
        isAvailable: true
    });
    const [profileFormData, setProfileFormData] = useState({});
    const [isEditingProfile, setIsEditingProfile] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        loadDashboardData();
    }, [user, navigate]);

    const loadDashboardData = async () => {
        try {
            const [bookingsRes, providerRes, servicesRes] = await Promise.all([
                api.get("/bookings/provider"),
                api.get("/providers/me").catch(() => ({ data: null })),
                api.get("/providers/me/services").catch(() => ({ data: [] }))
            ]);
            
            const bookingsData = bookingsRes.data || [];
            setBookings(bookingsData);
            
            if (providerRes.data) {
                setProvider(providerRes.data);
                setProfileFormData({
                    firstName: providerRes.data.firstName || "",
                    lastName: providerRes.data.lastName || "",
                    phone: providerRes.data.phone || "",
                    practiceArea: providerRes.data.practiceArea || "",
                    experienceYears: providerRes.data.experienceYears || 0,
                    qualification: providerRes.data.qualification || "",
                    bio: providerRes.data.bio || "",
                    address: providerRes.data.address || "",
                    city: providerRes.data.city || "",
                    state: providerRes.data.state || "",
                    pincode: providerRes.data.pincode || "",
                    isActive: providerRes.data.isActive || false,
                    consultationFee: providerRes.data.consultationFee || 0
                });
            }
            
            setServices(servicesRes.data || []);
            
            setStats({
                totalBookings: bookingsData.length,
                completedSessions: bookingsData.filter(b => b.status === "COMPLETED").length,
                averageRating: providerRes.data?.rating || 0,
                totalEarnings: bookingsData.reduce((sum, b) => sum + (b.providerEarnings || 0), 0)
            });
        } catch (error) {
            console.error("Error loading dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put("/providers/me", profileFormData);
            // Update local provider state with response data
            if (response.data) {
                setProvider(response.data);
            }
            setIsEditingProfile(false);
            // Reload dashboard data to refresh all information
            await loadDashboardData();
            alert("Profile updated successfully!");
        } catch (error) {
            console.error("Error updating profile:", error);
            alert("Failed to update profile. Please try again.");
        }
    };

    const handleCreateService = async (e) => {
        e.preventDefault();
        try {
            await api.post("/providers/me/services", serviceFormData);
            setShowServiceForm(false);
            setServiceFormData({
                title: "",
                description: "",
                price: "",
                durationMinutes: 60,
                isAvailable: true
            });
            loadDashboardData();
            alert("Service created successfully!");
        } catch (error) {
            console.error("Error creating service:", error);
            alert("Failed to create service. Please try again.");
        }
    };

    const handleUpdateService = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/providers/me/services/${editingService.id}`, serviceFormData);
            setEditingService(null);
            setShowServiceForm(false);
            setServiceFormData({
                title: "",
                description: "",
                price: "",
                durationMinutes: 60,
                isAvailable: true
            });
            loadDashboardData();
            alert("Service updated successfully!");
        } catch (error) {
            console.error("Error updating service:", error);
            alert("Failed to update service. Please try again.");
        }
    };

    const handleDeleteService = async (serviceId) => {
        if (!window.confirm("Are you sure you want to delete this service?")) return;
        try {
            await api.delete(`/providers/me/services/${serviceId}`);
            loadDashboardData();
            alert("Service deleted successfully!");
        } catch (error) {
            console.error("Error deleting service:", error);
            alert("Failed to delete service. Please try again.");
        }
    };

    const handleEditService = (service) => {
        setEditingService(service);
        setServiceFormData({
            title: service.title || "",
            description: service.description || "",
            price: service.price || "",
            durationMinutes: service.durationMinutes || 60,
            isAvailable: service.isAvailable !== false
        });
        setShowServiceForm(true);
    };


    if (loading) {
        return <div className="container py-5 text-center">Loading...</div>;
    }

    return (
        <div className="container-fluid" style={{ marginTop: "80px" }}>
            <div className="row">
                {/* Sidebar */}
                <nav className="col-md-3 col-lg-2 d-md-block sidebar" style={{ 
                    background: "linear-gradient(135deg, #28a745 0%, #20c997 100%)", 
                    minHeight: "100vh", 
                    color: "white",
                    paddingTop: "20px"
                }}>
                    <ul className="nav flex-column">
                        <li className="nav-item">
                            <a className={`nav-link ${activeSection === "dashboard" ? "active" : ""}`} 
                               href="#dashboard" onClick={() => setActiveSection("dashboard")}
                               style={{ color: activeSection === "dashboard" ? "white" : "rgba(255,255,255,0.8)" }}>
                                <i className="fas fa-tachometer-alt me-2"></i>Dashboard
                            </a>
                        </li>
                        <li className="nav-item">
                            <a className={`nav-link ${activeSection === "bookings" ? "active" : ""}`} 
                               href="#bookings" onClick={() => setActiveSection("bookings")}
                               style={{ color: activeSection === "bookings" ? "white" : "rgba(255,255,255,0.8)" }}>
                                <i className="fas fa-calendar-alt me-2"></i>Bookings
                            </a>
                        </li>
                        <li className="nav-item">
                            <a className={`nav-link ${activeSection === "services" ? "active" : ""}`} 
                               href="#services" onClick={() => setActiveSection("services")}
                               style={{ color: activeSection === "services" ? "white" : "rgba(255,255,255,0.8)" }}>
                                <i className="fas fa-gavel me-2"></i>My Services
                            </a>
                        </li>
                        <li className="nav-item">
                            <a className={`nav-link ${activeSection === "earnings" ? "active" : ""}`} 
                               href="#earnings" onClick={() => setActiveSection("earnings")}
                               style={{ color: activeSection === "earnings" ? "white" : "rgba(255,255,255,0.8)" }}>
                                <i className="fas fa-rupee-sign me-2"></i>Earnings
                            </a>
                        </li>
                        <li className="nav-item">
                            <a className={`nav-link ${activeSection === "profile" ? "active" : ""}`} 
                               href="#profile" onClick={() => setActiveSection("profile")}
                               style={{ color: activeSection === "profile" ? "white" : "rgba(255,255,255,0.8)" }}>
                                <i className="fas fa-user me-2"></i>Profile
                            </a>
                        </li>
                    </ul>
                </nav>

                {/* Main Content */}
                <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4">
                    <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                        <h1 className="h2">Provider Dashboard</h1>
                        <div className="dropdown">
                            <button className="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                <i className="fas fa-user-tie me-1"></i>{user?.firstName || "Provider"}
                            </button>
                            <ul className="dropdown-menu">
                                <li><a className="dropdown-item" href="#" onClick={handleLogout}>
                                    <i className="fas fa-sign-out-alt me-2"></i>Logout
                                </a></li>
                            </ul>
                        </div>
                    </div>

                    {activeSection === "dashboard" && (
                        <>
                            {/* Stats Cards */}
                            <div className="row mb-4">
                                <div className="col-xl-3 col-md-6 mb-4">
                                    <div className="card shadow-sm">
                                        <div className="card-body">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <div className="text-muted small">Total Bookings</div>
                                                    <h4 className="mb-0">{stats.totalBookings}</h4>
                                                </div>
                                                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-calendar-alt"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-xl-3 col-md-6 mb-4">
                                    <div className="card shadow-sm">
                                        <div className="card-body">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <div className="text-muted small">Completed Sessions</div>
                                                    <h4 className="mb-0">{stats.completedSessions}</h4>
                                                </div>
                                                <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-check-circle"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-xl-3 col-md-6 mb-4">
                                    <div className="card shadow-sm">
                                        <div className="card-body">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <div className="text-muted small">Average Rating</div>
                                                    <h4 className="mb-0">{stats.averageRating.toFixed(1)}</h4>
                                                </div>
                                                <div className="bg-info text-white rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-star"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-xl-3 col-md-6 mb-4">
                                    <div className="card shadow-sm">
                                        <div className="card-body">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <div className="text-muted small">Total Earnings</div>
                                                    <h4 className="mb-0">₹{stats.totalEarnings}</h4>
                                                </div>
                                                <div className="bg-warning text-white rounded-circle d-flex align-items-center justify-content-center"
                                                     style={{ width: "60px", height: "60px" }}>
                                                    <i className="fas fa-rupee-sign"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Bookings */}
                            <div className="card shadow-sm">
                                <div className="card-header">
                                    <h6 className="m-0 font-weight-bold text-primary">Recent Bookings</h6>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        <table className="table table-bordered">
                                            <thead>
                                                <tr>
                                                    <th>User</th>
                                                    <th>Service</th>
                                                    <th>Date</th>
                                                    <th>Status</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {bookings.length > 0 ? (
                                                    bookings.slice(0, 5).map((booking) => (
                                                        <tr key={booking.id}>
                                                            <td>{booking.user?.firstName} {booking.user?.lastName}</td>
                                                            <td>{booking.service?.title || "N/A"}</td>
                                                            <td>{new Date(booking.bookingDate).toLocaleDateString()}</td>
                                                            <td>
                                                                <span className={`badge bg-${booking.status === "COMPLETED" ? "success" : booking.status === "PENDING" ? "warning" : "secondary"}`}>
                                                                    {booking.status}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                {booking.status === "CONFIRMED" && (
                                                                    <button className="btn btn-sm btn-primary">
                                                                        Join Call
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="5" className="text-center text-muted">No bookings found</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeSection === "bookings" && (
                        <div className="card shadow-sm">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <h6 className="m-0 font-weight-bold text-primary">Booking Requests</h6>
                                <div className="btn-group btn-group-sm" role="group">
                                    <button 
                                        type="button" 
                                        className={`btn ${activeSection === "bookings" ? "btn-primary" : "btn-outline-primary"}`}
                                        onClick={() => setBookings(bookings)}
                                    >
                                        All
                                    </button>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="table-responsive">
                                    <table className="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>User</th>
                                                <th>Service</th>
                                                <th>Date & Time</th>
                                                <th>Status</th>
                                                <th>Notes</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bookings.length > 0 ? (
                                                bookings.map((booking) => (
                                                    <tr key={booking.id}>
                                                        <td>
                                                            <div>
                                                                <strong>{booking.user?.firstName} {booking.user?.lastName}</strong>
                                                                <br />
                                                                <small className="text-muted">{booking.user?.email}</small>
                                                            </div>
                                                        </td>
                                                        <td>{booking.service?.title || booking.service?.name || "N/A"}</td>
                                                        <td>
                                                            <div>
                                                                <strong>{new Date(booking.bookingDate).toLocaleDateString()}</strong>
                                                                <br />
                                                                <small className="text-muted">
                                                                    {booking.startTime} - {booking.endTime || "N/A"}
                                                                </small>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className={`badge bg-${
                                                                booking.status === "COMPLETED" ? "success" : 
                                                                booking.status === "CONFIRMED" ? "info" : 
                                                                booking.status === "PENDING" ? "warning" : 
                                                                booking.status === "CANCELLED" ? "danger" : "secondary"
                                                            }`}>
                                                                {booking.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {booking.notes ? (
                                                                <small className="text-muted" style={{ maxWidth: "200px", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                                    {booking.notes}
                                                                </small>
                                                            ) : (
                                                                <span className="text-muted">-</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {booking.status === "PENDING" && (
                                                                <div className="btn-group btn-group-sm" role="group">
                                                                    <button
                                                                        className="btn btn-success"
                                                                        onClick={async () => {
                                                                            try {
                                                                                await api.put(`/bookings/${booking.id}/confirm`);
                                                                                loadDashboardData();
                                                                            } catch (error) {
                                                                                console.error("Error confirming booking:", error);
                                                                                alert("Failed to confirm booking. Please try again.");
                                                                            }
                                                                        }}
                                                                        title="Accept Booking"
                                                                    >
                                                                        <i className="fas fa-check"></i> Accept
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-danger"
                                                                        onClick={async () => {
                                                                            if (window.confirm("Are you sure you want to reject this booking request?")) {
                                                                                try {
                                                                                    await api.put(`/bookings/${booking.id}/cancel`);
                                                                                    loadDashboardData();
                                                                                } catch (error) {
                                                                                    console.error("Error rejecting booking:", error);
                                                                                    alert("Failed to reject booking. Please try again.");
                                                                                }
                                                                            }
                                                                        }}
                                                                        title="Reject Booking"
                                                                    >
                                                                        <i className="fas fa-times"></i> Reject
                                                                    </button>
                                                                </div>
                                                            )}
                                                            {booking.status === "CONFIRMED" && (
                                                                <button className="btn btn-sm btn-primary">
                                                                    <i className="fas fa-video me-1"></i>Join Call
                                                                </button>
                                                            )}
                                                            {booking.status === "COMPLETED" && (
                                                                <span className="text-success">
                                                                    <i className="fas fa-check-circle"></i> Completed
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="6" className="text-center text-muted py-4">
                                                        <i className="fas fa-calendar-times fa-2x mb-2"></i>
                                                        <p className="mb-0">No booking requests found</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === "services" && (
                        <div>
                            <div className="card shadow-sm mb-3">
                                <div className="card-header d-flex justify-content-between align-items-center">
                                <h6 className="m-0 font-weight-bold text-primary">My Services</h6>
                                    <button 
                                        className="btn btn-primary btn-sm"
                                        onClick={() => {
                                            setEditingService(null);
                                            setServiceFormData({
                                                title: "",
                                                description: "",
                                                price: "",
                                                durationMinutes: 60,
                                                isAvailable: true
                                            });
                                            setShowServiceForm(!showServiceForm);
                                        }}
                                    >
                                        <i className={`fas fa-${showServiceForm ? "times" : "plus"} me-2`}></i>
                                        {showServiceForm ? "Cancel" : "Add Service"}
                                </button>
                                </div>
                            </div>

                            {showServiceForm && (
                                <div className="card shadow-sm mb-3">
                                    <div className="card-header">
                                        <h6 className="m-0 font-weight-bold text-primary">
                                            {editingService ? "Edit Service" : "Add New Service"}
                                        </h6>
                                    </div>
                                    <div className="card-body">
                                        <form onSubmit={editingService ? handleUpdateService : handleCreateService}>
                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Service Title *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={serviceFormData.title}
                                                        onChange={(e) => setServiceFormData({ ...serviceFormData, title: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Price (₹) *</label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        value={serviceFormData.price}
                                                        onChange={(e) => setServiceFormData({ ...serviceFormData, price: e.target.value })}
                                                        min="0"
                                                        step="0.01"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Duration (minutes) *</label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        value={serviceFormData.durationMinutes}
                                                        onChange={(e) => setServiceFormData({ ...serviceFormData, durationMinutes: parseInt(e.target.value) })}
                                                        min="15"
                                                        step="15"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Status</label>
                                                    <select
                                                        className="form-select"
                                                        value={serviceFormData.isAvailable ? "true" : "false"}
                                                        onChange={(e) => setServiceFormData({ ...serviceFormData, isAvailable: e.target.value === "true" })}
                                                    >
                                                        <option value="true">Available</option>
                                                        <option value="false">Unavailable</option>
                                                    </select>
                                                </div>
                                                <div className="col-12 mb-3">
                                                    <label className="form-label">Description</label>
                                                    <textarea
                                                        className="form-control"
                                                        rows="3"
                                                        value={serviceFormData.description}
                                                        onChange={(e) => setServiceFormData({ ...serviceFormData, description: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <button type="submit" className="btn btn-primary">
                                                    <i className="fas fa-save me-2"></i>
                                                    {editingService ? "Update Service" : "Create Service"}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-secondary"
                                                    onClick={() => {
                                                        setShowServiceForm(false);
                                                        setEditingService(null);
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}

                            <div className="card shadow-sm">
                            <div className="card-body">
                                    {services.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table table-hover">
                                                <thead>
                                                    <tr>
                                                        <th>Title</th>
                                                        <th>Description</th>
                                                        <th>Price</th>
                                                        <th>Duration</th>
                                                        <th>Status</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {services.map((service) => (
                                                        <tr key={service.id}>
                                                            <td>{service.title || service.name}</td>
                                                            <td>
                                                                <small className="text-muted">
                                                                    {service.description || "No description"}
                                                                </small>
                                                            </td>
                                                            <td>₹{service.price || 0}</td>
                                                            <td>{service.durationMinutes || 60} min</td>
                                                            <td>
                                                                <span className={`badge bg-${service.isAvailable ? "success" : "danger"}`}>
                                                                    {service.isAvailable ? "Available" : "Unavailable"}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div className="btn-group btn-group-sm">
                                                                    <button
                                                                        className="btn btn-outline-primary"
                                                                        onClick={() => handleEditService(service)}
                                                                    >
                                                                        <i className="fas fa-edit"></i>
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-outline-danger"
                                                                        onClick={() => handleDeleteService(service.id)}
                                                                    >
                                                                        <i className="fas fa-trash"></i>
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-4">
                                            <i className="fas fa-gavel fa-3x text-muted mb-3"></i>
                                            <p className="text-muted">No services added yet. Click "Add Service" to create one.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === "earnings" && (
                        <div className="card shadow-sm">
                            <div className="card-header">
                                <h6 className="m-0 font-weight-bold text-primary">Earnings & Payments</h6>
                            </div>
                            <div className="card-body">
                                <h3 className="text-success">₹{stats.totalEarnings}</h3>
                                <p className="text-muted">Total Earnings</p>
                            </div>
                        </div>
                    )}

                    {activeSection === "profile" && (
                        <div>
                            <div className="card shadow-sm mb-3">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <h6 className="m-0 font-weight-bold text-primary">Profile Management</h6>
                                <div>
                                    {!isEditingProfile ? (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => setIsEditingProfile(true)}
                                        >
                                            <i className="fas fa-edit me-2"></i>Edit Profile
                                        </button>
                                    ) : (
                                        <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => {
                                                setIsEditingProfile(false);
                                                loadDashboardData();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                            </div>

                            <div className="card shadow-sm">
                            <div className="card-body">
                                    {isEditingProfile ? (
                                        <form onSubmit={handleUpdateProfile}>
                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">First Name *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.firstName || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, firstName: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Last Name *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.lastName || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, lastName: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Phone *</label>
                                                    <input
                                                        type="tel"
                                                        className="form-control"
                                                        value={profileFormData.phone || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, phone: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Practice Area *</label>
                                                    <select
                                                        className="form-select"
                                                        value={profileFormData.practiceArea || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, practiceArea: e.target.value })}
                                                        required
                                                    >
                                                        <option value="">Select Practice Area</option>
                                                        <option value="Criminal Law">Criminal Law</option>
                                                        <option value="Civil Law">Civil Law</option>
                                                        <option value="Family Law">Family Law</option>
                                                        <option value="Corporate Law">Corporate Law</option>
                                                        <option value="Property Law">Property Law</option>
                                                        <option value="Tax Law">Tax Law</option>
                                                        <option value="Immigration Law">Immigration Law</option>
                                                        <option value="Intellectual Property">Intellectual Property</option>
                                                        <option value="Labor Law">Labor Law</option>
                                                        <option value="Constitutional Law">Constitutional Law</option>
                                                        <option value="Environmental Law">Environmental Law</option>
                                                        <option value="Human Rights Law">Human Rights Law</option>
                                                        <option value="Consumer Law">Consumer Law</option>
                                                        <option value="Cyber Law">Cyber Law</option>
                                                        <option value="Arbitration & Mediation">Arbitration & Mediation</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Experience (Years) *</label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        value={profileFormData.experienceYears || 0}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, experienceYears: parseInt(e.target.value) })}
                                                        min="0"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Qualification</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.qualification || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, qualification: e.target.value })}
                                                        placeholder="e.g., LLB, LLM"
                                                    />
                                                </div>
                                                <div className="col-12 mb-3">
                                                    <label className="form-label">Bio</label>
                                                    <textarea
                                                        className="form-control"
                                                        rows="3"
                                                        value={profileFormData.bio || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, bio: e.target.value })}
                                                        placeholder="Tell us about yourself..."
                                                    />
                                                </div>
                                                <div className="col-12 mb-3">
                                                    <label className="form-label">Address</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.address || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, address: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4 mb-3">
                                                    <label className="form-label">City</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.city || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, city: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4 mb-3">
                                                    <label className="form-label">State</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.state || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, state: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4 mb-3">
                                                    <label className="form-label">Pincode</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={profileFormData.pincode || ""}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, pincode: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">Consultation Fee (₹) *</label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        value={profileFormData.consultationFee || 0}
                                                        onChange={(e) => setProfileFormData({ ...profileFormData, consultationFee: parseFloat(e.target.value) || 0 })}
                                                        min="0"
                                                        step="0.01"
                                                        required
                                                        placeholder="Enter consultation fee in rupees"
                                                    />
                                                    <small className="text-muted">This fee will be used when booking directly with you (without selecting a specific service)</small>
                                                </div>
                                            </div>
                                            <button type="submit" className="btn btn-primary">
                                                <i className="fas fa-save me-2"></i>Save Changes
                                            </button>
                                        </form>
                                    ) : (
                                        <div className="row">
                                            <div className="col-md-6">
                                                <h6 className="text-muted mb-3">Personal Information</h6>
                                                <p><strong>Name:</strong> {provider?.firstName} {provider?.lastName}</p>
                                                <p><strong>Email:</strong> {provider?.email}</p>
                                                <p><strong>Phone:</strong> {provider?.phone || "N/A"}</p>
                                                <p><strong>Practice Area:</strong> {provider?.practiceArea || "N/A"}</p>
                                                <p><strong>Experience:</strong> {provider?.experienceYears || 0} years</p>
                                                <p><strong>Qualification:</strong> {provider?.qualification || "N/A"}</p>
                                            </div>
                                            <div className="col-md-6">
                                                <h6 className="text-muted mb-3">Location</h6>
                                                <p><strong>Address:</strong> {provider?.address || "N/A"}</p>
                                                <p><strong>City:</strong> {provider?.city || "N/A"}</p>
                                                <p><strong>State:</strong> {provider?.state || "N/A"}</p>
                                                <p><strong>Pincode:</strong> {provider?.pincode || "N/A"}</p>
                                                <h6 className="text-muted mb-3 mt-3">Consultation Fee</h6>
                                                <p><strong>₹{provider?.consultationFee || 0}</strong> per consultation</p>
                                                <h6 className="text-muted mb-3 mt-3">About</h6>
                                                <p>{provider?.bio || "No bio available"}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
