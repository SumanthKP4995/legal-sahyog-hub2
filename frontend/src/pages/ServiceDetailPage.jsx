import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function ServiceDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [service, setService] = useState(null);
    const [provider, setProvider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadServiceDetails();
    }, [id]);


    const loadServiceDetails = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Try API first
            try {
                const res = await api.get(`/services/${id}`);
                const serviceData = res.data;
                setService(serviceData);
                
                if (serviceData.provider) {
                    setProvider(serviceData.provider);
                }
                return;
            } catch (apiError) {
                console.log("API failed:", apiError);
                setError("Service not found. Please try again later.");
            }
        } catch (error) {
            console.error("Error loading service:", error);
            setError("Failed to load service details");
        } finally {
            setLoading(false);
        }
    };

    const [showBookingForm, setShowBookingForm] = useState(false);
    const [bookingFormData, setBookingFormData] = useState({
        bookingDate: "",
        startTime: "",
        notes: ""
    });
    const [timeSlots, setTimeSlots] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [bookingError, setBookingError] = useState(null);
    const [bookingSuccess, setBookingSuccess] = useState(false);

    const handleBookNow = () => {
        if (!user) {
            navigate("/login?redirect=/service/" + id);
            return;
        }
        setShowBookingForm(true);
    };

    const handleDateChange = (e) => {
        const date = e.target.value;
        setBookingFormData({ ...bookingFormData, bookingDate: date, startTime: "" });
        if (date && provider?.id) {
            loadTimeSlots(date);
        } else {
            // Generate time slots if provider ID not available
            generateDummyTimeSlots();
        }
    };

    const generateDummyTimeSlots = () => {
        const slots = [];
        for (let hour = 9; hour <= 17; hour++) {
            slots.push(`${hour.toString().padStart(2, '0')}:00`);
            if (hour < 17) {
                slots.push(`${hour.toString().padStart(2, '0')}:30`);
            }
        }
        setTimeSlots(slots);
    };

    const loadTimeSlots = async (date) => {
        try {
            if (provider?.id) {
                const res = await api.get(`/bookings/available-slots/${provider.id}?date=${date}`);
                setTimeSlots(res.data || []);
            } else {
                generateDummyTimeSlots();
            }
        } catch (error) {
            console.error("Error loading time slots:", error);
            generateDummyTimeSlots();
        }
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setBookingError(null);
        setBookingSuccess(false);

        try {
            if (!service || !provider || !user) {
                setBookingError("Missing required information");
                return;
            }

            // Calculate end time
            const duration = service.durationMinutes || 60;
            const [hours, minutes] = bookingFormData.startTime.split(':').map(Number);
            const startTimeObj = new Date();
            startTimeObj.setHours(hours, minutes, 0, 0);
            const endTimeObj = new Date(startTimeObj.getTime() + duration * 60000);
            const endTime = `${endTimeObj.getHours().toString().padStart(2, '0')}:${endTimeObj.getMinutes().toString().padStart(2, '0')}`;

            const bookingData = {
                userId: user.id,
                providerId: provider.id,
                serviceId: service.id,
                bookingDate: bookingFormData.bookingDate,
                startTime: bookingFormData.startTime,
                endTime: endTime,
                notes: bookingFormData.notes || ""
            };

            const res = await api.post("/bookings", bookingData);
            
            // Show success message
            setBookingSuccess(true);
            
            // Navigate to user dashboard after 2 seconds (booking is now PENDING, provider will accept/reject)
            setTimeout(() => {
                navigate(`/dashboard/user?bookingSuccess=true`);
            }, 2000);
        } catch (error) {
            console.error("Error creating booking:", error);
            setBookingError(error?.response?.data?.message || "Failed to create booking. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ marginTop: "100px", minHeight: "60vh" }}>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-muted">Loading service details...</p>
                </div>
            </div>
        );
    }

    if (error || !service) {
        return (
            <div className="container" style={{ marginTop: "100px", minHeight: "60vh" }}>
                <div className="text-center py-5">
                    <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                    <h4 className="text-muted mb-3">{error || "Service not found"}</h4>
                    <Link to="/services" className="btn btn-primary">
                        <i className="fas fa-arrow-left me-2"></i>Back to Services
                    </Link>
                </div>
            </div>
        );
    }

    const languages = service.languages ? (typeof service.languages === 'string' ? JSON.parse(service.languages) : service.languages) : [];

    return (
        <div className="container" style={{ marginTop: "100px", padding: "40px 0" }}>
            <div className="row mb-4">
                <div className="col-12">
                    <Link to="/services" className="btn btn-outline-secondary mb-3">
                        <i className="fas fa-arrow-left me-2"></i>Back to Services
                    </Link>
                </div>
            </div>

            <div className="row">
                {/* Main Content */}
                <div className="col-lg-8">
                    {/* Service Header */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h1 className="display-5 fw-bold text-primary mb-3">{service.title || service.name}</h1>
                                    {service.category && (
                                        <span className="badge bg-primary mb-2">
                                            <i className="fas fa-tag me-1"></i>
                                            {service.category.name}
                                        </span>
                                    )}
                                </div>
                                <div className="text-end">
                                    <h2 className="text-primary mb-0">₹{service.price || 0}</h2>
                                    <p className="text-muted small mb-0">per consultation</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Service Description */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0"><i className="fas fa-info-circle me-2"></i>Service Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="mb-4">
                                <h6 className="fw-bold mb-3">Description</h6>
                                <p className="text-muted" style={{ lineHeight: "1.8", fontSize: "1.1rem" }}>
                                    {service.description || "No description available."}
                                </p>
                            </div>

                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center me-3"
                                             style={{ width: "50px", height: "50px" }}>
                                            <i className="fas fa-clock"></i>
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Duration</h6>
                                            <p className="text-muted mb-0">{service.durationMinutes || 60} minutes</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center me-3"
                                             style={{ width: "50px", height: "50px" }}>
                                            <i className="fas fa-check-circle"></i>
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Availability</h6>
                                            <p className="text-muted mb-0">
                                                {service.isAvailable ? (
                                                    <span className="text-success">Available</span>
                                                ) : (
                                                    <span className="text-danger">Not Available</span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {languages.length > 0 && (
                                    <div className="col-md-12">
                                        <div className="d-flex align-items-center mb-3">
                                            <div className="bg-info text-white rounded-circle d-inline-flex align-items-center justify-content-center me-3"
                                                 style={{ width: "50px", height: "50px" }}>
                                                <i className="fas fa-language"></i>
                                            </div>
                                            <div>
                                                <h6 className="mb-2">Languages Supported</h6>
                                                <div>
                                                    {languages.map((lang, index) => (
                                                        <span key={index} className="badge bg-info me-2 mb-2">
                                                            {lang}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* What's Included */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0"><i className="fas fa-check-circle me-2"></i>What's Included</h5>
                        </div>
                        <div className="card-body">
                            <ul className="list-unstyled">
                                <li className="mb-2">
                                    <i className="fas fa-check text-success me-2"></i>
                                    Professional legal consultation
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-check text-success me-2"></i>
                                    Detailed analysis of your case
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-check text-success me-2"></i>
                                    Expert advice and recommendations
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-check text-success me-2"></i>
                                    Follow-up support via email
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="col-lg-4">
                    {/* Provider Info */}
                    {provider && (
                        <div className="card shadow-sm mb-4">
                            <div className="card-header bg-primary text-white">
                                <h6 className="mb-0"><i className="fas fa-user-tie me-2"></i>About the Provider</h6>
                            </div>
                            <div className="card-body">
                                <div className="text-center mb-3">
                                    <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                         style={{ width: "80px", height: "80px", fontSize: "2rem" }}>
                                        <i className="fas fa-user"></i>
                                    </div>
                                    <h5 className="mb-1">{provider.firstName} {provider.lastName}</h5>
                                    {provider.practiceArea && (
                                        <p className="text-muted small mb-2">{provider.practiceArea}</p>
                                    )}
                                    {provider.rating && (
                                        <div className="mb-2">
                                            <div className="d-flex justify-content-center align-items-center">
                                                <i className="fas fa-star text-warning me-1"></i>
                                                <span className="fw-bold">{provider.rating.toFixed(1)}</span>
                                                {provider.totalSessions && (
                                                    <span className="text-muted ms-2">({provider.totalSessions} sessions)</span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <hr />

                                <div className="mb-3">
                                    {provider.experienceYears && (
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Experience:</span>
                                            <span className="fw-bold">{provider.experienceYears}+ years</span>
                                        </div>
                                    )}
                                    {provider.city && (
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Location:</span>
                                            <span className="fw-bold">
                                                <i className="fas fa-map-marker-alt text-primary me-1"></i>
                                                {provider.city}
                                                {provider.state && `, ${provider.state}`}
                                            </span>
                                        </div>
                                    )}
                                    {provider.barCouncilNumber && (
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Bar Council:</span>
                                            <span className="fw-bold">{provider.barCouncilNumber}</span>
                                        </div>
                                    )}
                                </div>

                                {provider.bio && (
                                    <>
                                        <hr />
                                        <div>
                                            <h6 className="fw-bold mb-2">About</h6>
                                            <p className="text-muted small">{provider.bio}</p>
                                        </div>
                                    </>
                                )}

                                {provider.qualification && (
                                    <>
                                        <hr />
                                        <div>
                                            <h6 className="fw-bold mb-2">Qualifications</h6>
                                            <p className="text-muted small">{provider.qualification}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Booking Card */}
                    <div className="card shadow-lg border-0" style={{ borderRadius: "20px", overflow: "hidden" }}>
                        <div className="card-header text-white py-3" style={{ 
                            border: "none",
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                        }}>
                            <h5 className="mb-0 fw-bold">
                                <i className="fas fa-calendar-check me-2"></i>Book Consultation
                            </h5>
                        </div>
                        <div className="card-body p-4" style={{ backgroundColor: "#ffffff" }}>
                            {!showBookingForm ? (
                                <>
                                    <div className="mb-4">
                                        <div className="d-flex justify-content-between align-items-center mb-3 p-3" style={{ backgroundColor: "#f8f9fa", borderRadius: "12px" }}>
                                            <span className="text-muted">Service Fee:</span>
                                            <span className="fw-bold fs-6">₹{service.price || 0}</span>
                                        </div>
                                        <div className="alert alert-info mb-3" style={{ borderRadius: "12px", border: "none" }}>
                                            <i className="fas fa-info-circle me-2"></i>
                                            <small>Payment will be processed after the provider accepts your booking request.</small>
                                        </div>
                                    </div>

                                    <button
                                        className="btn btn-primary w-100 btn-lg mb-3"
                                        onClick={handleBookNow}
                                        disabled={!service.isAvailable}
                                        style={{ 
                                            borderRadius: "12px",
                                            padding: "14px",
                                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                            border: "none",
                                            boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                                            transition: "all 0.3s ease"
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = "translateY(-2px)";
                                            e.currentTarget.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.5)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = "translateY(0)";
                                            e.currentTarget.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.4)";
                                        }}
                                    >
                                        <i className="fas fa-calendar-plus me-2"></i>
                                        {user ? "Book Now" : "Login to Book"}
                                    </button>

                                    {!service.isAvailable && (
                                        <div className="alert alert-warning mb-3" style={{ borderRadius: "12px", border: "none" }}>
                                            <i className="fas fa-exclamation-triangle me-2"></i>
                                            This service is currently not available
                                        </div>
                                    )}

                                    <div className="text-center">
                                        <small className="text-muted">
                                            <i className="fas fa-shield-alt me-1 text-primary"></i>
                                            Secure booking • Cancel anytime
                                        </small>
                                    </div>
                                </>
                            ) : (
                                <form onSubmit={handleBookingSubmit}>
                                    {bookingSuccess && (
                                        <div className="alert alert-success mb-4" style={{ borderRadius: "12px", border: "none" }}>
                                            <i className="fas fa-check-circle me-2"></i>
                                            Booking request sent successfully! The provider will review and respond to your request.
                                        </div>
                                    )}
                                    {bookingError && (
                                        <div className="alert alert-danger mb-4" style={{ borderRadius: "12px", border: "none" }}>
                                            <i className="fas fa-exclamation-circle me-2"></i>
                                            {bookingError}
                                        </div>
                                    )}

                                    <div className="mb-4">
                                        <label htmlFor="bookingDate" className="form-label fw-bold mb-2">
                                            <i className="fas fa-calendar-alt me-2 text-primary"></i>Select Date
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control form-control-lg"
                                            id="bookingDate"
                                            name="bookingDate"
                                            value={bookingFormData.bookingDate}
                                            onChange={handleDateChange}
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                            disabled={submitting}
                                            style={{ borderRadius: "12px", border: "2px solid #e9ecef", padding: "12px" }}
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-bold mb-2">
                                            <i className="fas fa-clock me-2 text-primary"></i>Available Time Slots
                                        </label>
                                        <div className="row g-2">
                                            {timeSlots.length > 0 ? (
                                                timeSlots.map((slot, index) => (
                                                    <div key={index} className="col-6">
                                                        <button
                                                            type="button"
                                                            className={`btn w-100 ${bookingFormData.startTime === slot ? "btn-primary" : "btn-outline-primary"}`}
                                                            onClick={() => setBookingFormData({ ...bookingFormData, startTime: slot })}
                                                            disabled={submitting}
                                                            style={{ 
                                                                borderRadius: "10px",
                                                                padding: "10px",
                                                                borderWidth: bookingFormData.startTime === slot ? "2px" : "2px",
                                                                transition: "all 0.2s ease"
                                                            }}
                                                        >
                                                            {slot}
                                                        </button>
                                                    </div>
                                                ))
                                            ) : bookingFormData.bookingDate ? (
                                                <div className="col-12 text-center text-muted py-3">
                                                    <i className="fas fa-calendar-times fa-2x mb-2"></i>
                                                    <p className="mb-0">No available time slots for this date</p>
                                                </div>
                                            ) : (
                                                <div className="col-12 text-center text-muted py-3">
                                                    <i className="fas fa-calendar-alt fa-2x mb-2"></i>
                                                    <p className="mb-0">Please select a date to view available time slots</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label htmlFor="bookingNotes" className="form-label fw-bold mb-2">
                                            <i className="fas fa-sticky-note me-2 text-primary"></i>Reason/Notes (Optional)
                                        </label>
                                        <textarea
                                            className="form-control"
                                            id="bookingNotes"
                                            name="notes"
                                            rows="4"
                                            value={bookingFormData.notes}
                                            onChange={(e) => setBookingFormData({ ...bookingFormData, notes: e.target.value })}
                                            placeholder="Please provide details about your legal issue or reason for consultation..."
                                            disabled={submitting}
                                            style={{ borderRadius: "12px", border: "2px solid #e9ecef", padding: "12px" }}
                                        ></textarea>
                                    </div>

                                    <div className="card mb-4" style={{ 
                                        borderRadius: "12px", 
                                        border: "2px solid #e9ecef",
                                        background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)"
                                    }}>
                                        <div className="card-body p-3">
                                            <h6 className="card-title fw-bold mb-3">
                                                <i className="fas fa-receipt me-2 text-primary"></i>Booking Summary
                                            </h6>
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <span className="text-muted">Service Fee:</span>
                                                <span className="fw-bold">₹{service.price || 0}</span>
                                            </div>
                                            <div className="alert alert-info mt-3 mb-0" style={{ borderRadius: "8px", border: "none", fontSize: "0.85rem" }}>
                                                <i className="fas fa-info-circle me-2"></i>
                                                Payment will be processed after provider accepts your request.
                                            </div>
                                        </div>
                                    </div>

                                    <div className="d-grid gap-2">
                                        <button
                                            type="submit"
                                            className="btn btn-primary btn-lg"
                                            disabled={submitting || !bookingFormData.bookingDate || !bookingFormData.startTime}
                                            style={{ 
                                                borderRadius: "12px",
                                                padding: "14px",
                                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                                border: "none",
                                                boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                                                transition: "all 0.3s ease"
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!e.currentTarget.disabled) {
                                                    e.currentTarget.style.transform = "translateY(-2px)";
                                                    e.currentTarget.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.5)";
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = "translateY(0)";
                                                e.currentTarget.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.4)";
                                            }}
                                        >
                                            {submitting ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fas fa-calendar-check me-2"></i>Submit Booking Request
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowBookingForm(false)}
                                            disabled={submitting}
                                            style={{ borderRadius: "12px", padding: "12px" }}
                                        >
                                            <i className="fas fa-times me-2"></i>Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

