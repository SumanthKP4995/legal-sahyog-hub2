import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function ProviderProfilePage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [provider, setProvider] = useState(null);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [bookingFormData, setBookingFormData] = useState({
        bookingDate: "",
        startTime: "",
        notes: ""
    });
    const [timeSlots, setTimeSlots] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [bookingError, setBookingError] = useState(null);
    const [bookingSuccess, setBookingSuccess] = useState(false);

    useEffect(() => {
        loadProviderDetails();
    }, [id]);

    const loadProviderDetails = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Load provider details
            const providerRes = await api.get(`/public/providers/${id}`);
            setProvider(providerRes.data);
            
            // Load provider's services
            try {
                const servicesRes = await api.get(`/services/provider/${id}`);
                console.log("Provider services loaded:", servicesRes.data);
                setServices(servicesRes.data || []);
                // If services exist, select first one by default
                if (servicesRes.data && servicesRes.data.length > 0) {
                    setSelectedService(servicesRes.data[0]);
                }
            } catch (servicesError) {
                console.log("No services found for provider:", servicesError);
                setServices([]);
            }
        } catch (error) {
            console.error("Error loading provider:", error);
            setError("Provider not found. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const loadTimeSlots = async (date) => {
        if (!provider || !date) return;
        try {
            const res = await api.get(`/bookings/available-slots/${provider.id}?date=${date}`);
            const slots = res.data || [];
            // Convert LocalTime format (HH:mm:ss) to HH:mm
            const formattedSlots = slots.map(slot => {
                if (typeof slot === 'string') {
                    return slot.substring(0, 5); // Take only HH:mm
                }
                return slot;
            });
            setTimeSlots(formattedSlots);
        } catch (error) {
            console.error("Error loading time slots:", error);
            // Fallback to generating default slots
            generateDefaultTimeSlots();
        }
    };

    const generateDefaultTimeSlots = () => {
        const slots = [];
        for (let hour = 9; hour <= 17; hour++) {
            slots.push(`${hour.toString().padStart(2, '0')}:00`);
            if (hour < 17) {
                slots.push(`${hour.toString().padStart(2, '0')}:30`);
            }
        }
        setTimeSlots(slots);
    };

    const handleDateChange = (e) => {
        const date = e.target.value;
        setBookingFormData({ ...bookingFormData, bookingDate: date, startTime: "" });
        if (date && provider) {
            loadTimeSlots(date);
        } else if (date) {
            generateDefaultTimeSlots();
        }
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setBookingError(null);
        setBookingSuccess(false);

        try {
            if (!provider || !user) {
                setBookingError("Missing required information");
                return;
            }

            // Use selected service or provider consultation fee
            let serviceId = null;
            let price = provider.consultationFee || 0;
            let duration = 60; // Default duration

            if (selectedService) {
                serviceId = selectedService.id;
                price = selectedService.price || provider.consultationFee || 0;
                duration = selectedService.durationMinutes || 60;
            } else if (provider.consultationFee && provider.consultationFee > 0) {
                // Use provider's consultation fee if no service selected
                price = provider.consultationFee;
            } else {
                setBookingError("No service or consultation fee available. Please contact the provider.");
                return;
            }

            // Calculate end time
            const [hours, minutes] = bookingFormData.startTime.split(':').map(Number);
            const startTimeObj = new Date();
            startTimeObj.setHours(hours, minutes, 0, 0);
            const endTimeObj = new Date(startTimeObj.getTime() + duration * 60000);
            const endTime = `${endTimeObj.getHours().toString().padStart(2, '0')}:${endTimeObj.getMinutes().toString().padStart(2, '0')}`;

            // Validate required fields
            if (!bookingFormData.bookingDate || !bookingFormData.startTime) {
                setBookingError("Please select a date and time slot");
                setSubmitting(false);
                return;
            }

            const bookingData = {
                userId: user.id,
                providerId: provider.id,
                serviceId: serviceId || null, // Allow null if no service selected
                bookingDate: bookingFormData.bookingDate,
                startTime: bookingFormData.startTime,
                endTime: endTime,
                notes: bookingFormData.notes || ""
            };

            console.log("Submitting booking:", bookingData);
            const res = await api.post("/bookings", bookingData);
            console.log("Booking response:", res);
            console.log("Booking response data:", res.data);
            console.log("Booking response status:", res.status);
            
            // If we get a successful response (status 200 or 201), booking was created
            // The response.data should contain the booking object
            if (res && (res.status === 200 || res.status === 201)) {
                // Booking created successfully
                console.log("Booking created successfully!");
                setBookingSuccess(true);
                setBookingError(null);
                
                // Navigate to user dashboard after 2 seconds
                setTimeout(() => {
                    navigate(`/dashboard/user?bookingSuccess=true`);
                }, 2000);
                return; // Exit early on success
            } else {
                // If response exists but status is not 200/201, check for error message
                const errorMsg = res?.data?.message || "Booking creation failed";
                throw new Error(errorMsg);
            }
        } catch (error) {
            console.error("Error creating booking:", error);
            console.error("Error response:", error?.response);
            const errorMessage = error?.response?.data?.message || 
                                error?.response?.data?.error || 
                                error?.message || 
                                "Failed to create booking. Please try again.";
            setBookingError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    // Calculate fees
    const getConsultationFee = () => {
        if (selectedService) {
            return selectedService.price || 0;
        }
        return provider?.consultationFee || 0;
    };

    const consultationFee = getConsultationFee();
    const platformFee = consultationFee * 0.15; // 15% platform fee
    const total = consultationFee + platformFee;

    if (loading) {
        return (
            <div className="container" style={{ marginTop: "100px", minHeight: "60vh" }}>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-muted">Loading provider details...</p>
                </div>
            </div>
        );
    }

    if (error || !provider) {
        return (
            <div className="container" style={{ marginTop: "100px", minHeight: "60vh" }}>
                <div className="text-center py-5">
                    <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                    <h4 className="text-muted mb-3">{error || "Provider not found"}</h4>
                    <Link to="/services" className="btn btn-primary">
                        <i className="fas fa-arrow-left me-2"></i>Back to Services
                    </Link>
                </div>
            </div>
        );
    }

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
                {/* Left Column - Service Details */}
                <div className="col-lg-7 mb-4">
                    {/* Service Title and Price */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h2 className="mb-2">{selectedService?.title || provider.practiceArea || "Legal Consultation"}</h2>
                                    {provider.practiceArea && (
                                        <span className="badge bg-primary">
                                            <i className="fas fa-tag me-1"></i>
                                            {provider.practiceArea}
                                        </span>
                                    )}
                                </div>
                                <div className="text-end">
                                    <h2 className="text-primary mb-0">₹{consultationFee}</h2>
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
                                    {selectedService?.description || provider.bio || "Professional legal consultation service. Expert advice and guidance for your legal needs."}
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
                                            <p className="text-muted mb-0">{selectedService?.durationMinutes || 60} minutes</p>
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
                                                {provider.isActive ? (
                                                    <span className="text-success">Available</span>
                                                ) : (
                                                    <span className="text-danger">Not Available</span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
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

                    {/* Services List (if multiple services) */}
                    {services.length > 1 && (
                        <div className="card shadow-sm mb-4">
                            <div className="card-header bg-primary text-white">
                                <h5 className="mb-0"><i className="fas fa-gavel me-2"></i>Available Services</h5>
                            </div>
                            <div className="card-body">
                                <div className="list-group">
                                    {services.map((service) => (
                                        <button
                                            key={service.id}
                                            type="button"
                                            className={`list-group-item list-group-item-action ${selectedService?.id === service.id ? 'active' : ''}`}
                                            onClick={() => setSelectedService(service)}
                                        >
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <h6 className="mb-1">{service.title || service.name}</h6>
                                                    <small className="text-muted">{service.description || "Professional legal service"}</small>
                                                </div>
                                                <div className="text-end">
                                                    <strong className="text-primary">₹{service.price || 0}</strong>
                                                    <br />
                                                    <small className="text-muted">{service.durationMinutes || 60} min</small>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Provider Info and Booking */}
                <div className="col-lg-5 mb-4">
                    {/* About the Provider */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-primary text-white">
                            <h6 className="mb-0"><i className="fas fa-user-tie me-2"></i>About the Provider</h6>
                        </div>
                        <div className="card-body">
                            <div className="text-center mb-3">
                                <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                     style={{ width: "80px", height: "80px", fontSize: "2.5rem" }}>
                                    <i className="fas fa-user-tie"></i>
                                </div>
                                <h5 className="mb-1">{provider.firstName} {provider.lastName}</h5>
                                {provider.verificationStatus === "VERIFIED" && (
                                    <span className="badge bg-success mb-2">Verified</span>
                                )}
                            </div>
                            
                            <div className="mb-3">
                                <strong>Specialization:</strong> {provider.practiceArea || "N/A"}
                            </div>
                            
                            {provider.rating && provider.rating > 0 && (
                                <div className="mb-3">
                                    <strong>Rating:</strong> 
                                    <span className="ms-2">
                                        <i className="fas fa-star text-warning"></i> {provider.rating.toFixed(1)}
                                    </span>
                                </div>
                            )}
                            
                            {provider.experienceYears && (
                                <div className="mb-3">
                                    <strong>Experience:</strong> {provider.experienceYears}+ years
                                </div>
                            )}
                            
                            {provider.city && (
                                <div className="mb-3">
                                    <strong>Location:</strong> 
                                    <i className="fas fa-map-marker-alt text-primary ms-2"></i>
                                    {provider.city}{provider.state && `, ${provider.state}`}
                                </div>
                            )}
                            
                            {provider.bio && (
                                <div className="mb-3">
                                    <strong>About:</strong>
                                    <p className="text-muted small mb-0 mt-1">{provider.bio}</p>
                                </div>
                            )}
                            
                            {provider.qualification && (
                                <div>
                                    <strong>Qualifications:</strong>
                                    <p className="text-muted small mb-0 mt-1">{provider.qualification}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Book Consultation Section */}
                    {user ? (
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
                                    <div>
                                        {/* Fee Breakdown */}
                                        <div className="mb-4">
                                            <div className="d-flex justify-content-between mb-2">
                                                <span>Service Fee:</span>
                                                <strong>₹{consultationFee}</strong>
                                            </div>
                                            <div className="d-flex justify-content-between mb-2">
                                                <span>Platform Fee (15%):</span>
                                                <strong>₹{platformFee.toFixed(2)}</strong>
                                            </div>
                                            <hr />
                                            <div className="d-flex justify-content-between">
                                                <strong>Total:</strong>
                                                <strong className="text-primary fs-5">₹{total.toFixed(2)}</strong>
                                            </div>
                                        </div>
                                        
                                        <button
                                            className="btn btn-primary btn-lg w-100"
                                            onClick={() => setShowBookingForm(true)}
                                            disabled={!provider.isActive || (consultationFee === 0 && services.length === 0)}
                                            style={{ 
                                                borderRadius: "12px",
                                                padding: "14px 30px",
                                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                                border: "none"
                                            }}
                                        >
                                            <i className="fas fa-calendar-plus me-2"></i>Book Now
                                        </button>
                                    </div>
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

                                        {/* Fee Summary */}
                                        <div className="mb-4 p-3 bg-light rounded">
                                            <h6 className="fw-bold mb-3">Booking Summary</h6>
                                            <div className="d-flex justify-content-between mb-2">
                                                <span>Service Fee:</span>
                                                <strong>₹{consultationFee}</strong>
                                            </div>
                                            <div className="d-flex justify-content-between mb-2">
                                                <span>Platform Fee (15%):</span>
                                                <strong>₹{platformFee.toFixed(2)}</strong>
                                            </div>
                                            <hr />
                                            <div className="d-flex justify-content-between">
                                                <strong>Total:</strong>
                                                <strong className="text-primary fs-5">₹{total.toFixed(2)}</strong>
                                            </div>
                                        </div>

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
                                                                style={{ borderRadius: "10px", padding: "10px" }}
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

                                        <div className="d-grid gap-2">
                                            <button
                                                type="submit"
                                                className="btn btn-primary btn-lg"
                                                disabled={submitting || !bookingFormData.bookingDate || !bookingFormData.startTime}
                                                style={{ 
                                                    borderRadius: "12px",
                                                    padding: "14px",
                                                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                                    border: "none"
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
                    ) : (
                        <div className="alert alert-info" style={{ borderRadius: "12px" }}>
                            <i className="fas fa-info-circle me-2"></i>
                            Please <Link to="/login">login</Link> to book a consultation with this provider.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
