import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function MyBookingsPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        loadBookings();
    }, [user, navigate]);

    const loadBookings = async () => {
        try {
            const res = await api.get("/bookings/user");
            const bookingsData = res.data || [];
            // Sort by date (most recent first)
            bookingsData.sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt) : new Date(a.bookingDate || 0);
                const dateB = b.createdAt ? new Date(b.createdAt) : new Date(b.bookingDate || 0);
                return dateB - dateA;
            });
            setBookings(bookingsData);
        } catch (error) {
            console.error("Error loading bookings:", error);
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

    if (loading) {
        return (
            <div className="container py-5 text-center" style={{ marginTop: "100px" }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ marginTop: "100px" }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>My Bookings</h2>
                <Link to="/services" className="btn btn-primary">
                    <i className="fas fa-plus me-2"></i>Book New Session
                </Link>
            </div>

            {bookings.length === 0 ? (
                <div className="card text-center py-5">
                    <div className="card-body">
                        <i className="fas fa-calendar-times fa-4x text-muted mb-3"></i>
                        <h4 className="text-muted">No bookings found</h4>
                        <p className="text-muted">You haven't made any bookings yet.</p>
                        <Link to="/services" className="btn btn-primary">
                            <i className="fas fa-search me-2"></i>Find Services
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="card">
                    <div className="card-header bg-primary text-white">
                        <h5 className="mb-0">
                            <i className="fas fa-calendar-alt me-2"></i>All Bookings ({bookings.length})
                        </h5>
                    </div>
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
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
                                    {bookings.map((booking) => (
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
                                                    <>
                                                        <span className="badge bg-success me-2">
                                                            <i className="fas fa-check-circle me-1"></i>Accepted
                                                        </span>
                                                        <Link 
                                                            to={`/video-consultation?bookingId=${booking.id}`} 
                                                            className="btn btn-sm btn-primary"
                                                        >
                                                            <i className="fas fa-video me-1"></i>Join Call
                                                        </Link>
                                                    </>
                                                )}
                                                {booking.status === "PENDING" && (
                                                    <span className="text-muted small">
                                                        <i className="fas fa-clock me-1"></i>Waiting for provider confirmation
                                                    </span>
                                                )}
                                                {booking.status === "COMPLETED" && (
                                                    <>
                                                        <span className="badge bg-success me-2">
                                                            <i className="fas fa-check-circle me-1"></i>Accepted & Completed
                                                        </span>
                                                        <Link 
                                                            to={`/feedback?bookingId=${booking.id}`} 
                                                            className="btn btn-sm btn-outline-success"
                                                        >
                                                            <i className="fas fa-star me-1"></i>Review
                                                        </Link>
                                                    </>
                                                )}
                                                {booking.status === "CANCELLED" && (
                                                    <span className="badge bg-danger">
                                                        <i className="fas fa-times-circle me-1"></i>Rejected/Cancelled
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

