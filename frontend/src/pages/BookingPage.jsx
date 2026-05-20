import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function BookingPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const serviceId = searchParams.get("serviceId");
    
    const [service, setService] = useState(null);
    const [provider, setProvider] = useState(null);
    const [formData, setFormData] = useState({
        bookingDate: "",
        startTime: "",
        notes: ""
    });
    const [timeSlots, setTimeSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        if (serviceId) {
            loadServiceDetails();
        }
    }, [serviceId, user, navigate]);

    const loadServiceDetails = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/services/${serviceId}`);
            const serviceData = res.data;
            setService(serviceData);
            if (serviceData.provider) {
                setProvider(serviceData.provider);
            }
        } catch (error) {
            console.error("Error loading service:", error);
            setError("Failed to load service details");
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (e) => {
        const date = e.target.value;
        setFormData({ ...formData, bookingDate: date, startTime: "" });
        if (date) {
            loadTimeSlots(date);
        }
    };

    const loadTimeSlots = async (date) => {
        try {
            const res = await api.get(`/providers/${provider?.id}/availability?date=${date}`);
            setTimeSlots(res.data || []);
        } catch (error) {
            console.error("Error loading time slots:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const bookingData = {
                serviceId: service.id,
                providerId: provider.id,
                bookingDate: formData.bookingDate,
                startTime: formData.startTime,
                notes: formData.notes,
                totalAmount: service.price || provider.consultationFee || 0
            };
            const res = await api.post("/bookings", bookingData);
            // Skip payment and directly confirm booking
            if (res.data.id) {
                // Update booking status to CONFIRMED directly
                try {
                    await api.put(`/bookings/${res.data.id}/confirm`);
                } catch (confirmError) {
                    console.error("Error confirming booking:", confirmError);
                }
                navigate(`/dashboard/user?bookingSuccess=true`);
            } else {
                navigate(`/dashboard/user?bookingSuccess=true`);
            }
        } catch (error) {
            setError(error?.response?.data?.message || "Failed to create booking");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="container py-5 text-center">Loading...</div>;
    }

    if (!service) {
        return (
            <div className="container py-5 text-center">
                <p>Service not found</p>
                <Link to="/services" className="btn btn-primary">Browse Services</Link>
            </div>
        );
    }

    const calculateTotal = () => {

        const servicePrice =
            service.price ||
            provider?.consultationFee ||
            0;

        const platformFee = servicePrice * 0.15;

        return servicePrice + platformFee;
    };

    return (
        <div className="container" style={{ marginTop: "100px" }}>
            <div className="row">
                <div className="col-lg-8">
                    {/* Service Details */}
                    <div className="card mb-4">
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-8">
                                    <h4>{service.title || service.name}</h4>
                                    <p className="text-muted">{service.description}</p>
                                    <div className="d-flex align-items-center mb-2">
                                        <i className="fas fa-user text-primary me-2"></i>
                                        <span>{provider?.firstName} {provider?.lastName}</span>
                                    </div>
                                    <div className="d-flex align-items-center">
                                        <i className="fas fa-clock text-primary me-2"></i>
                                        <span>{service.durationMinutes || 60} minutes</span>
                                    </div>
                                </div>
                                <div className="col-md-4 text-end">
                                    <h3 className="text-primary">
                                        ₹{service.price || provider?.consultationFee || 0}
                                    </h3>
                                    <p className="text-muted small">per consultation</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Booking Form */}
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0"><i className="fas fa-calendar-plus me-2"></i>Book Your Consultation</h5>
                        </div>
                        <div className="card-body">
                            {error && <div className="alert alert-danger">{error}</div>}
                            
                            <form onSubmit={handleSubmit}>
                                <input type="hidden" name="serviceId" value={service.id} />
                                <input type="hidden" name="providerId" value={provider?.id} />
                                
                                <div className="mb-4">
                                    <label htmlFor="bookingDate" className="form-label">Select Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        id="bookingDate"
                                        name="bookingDate"
                                        value={formData.bookingDate}
                                        onChange={handleDateChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                        disabled={submitting}
                                    />
                                </div>
                                
                                <div className="mb-4">
                                    <label className="form-label">Available Time Slots</label>
                                    <div className="row g-2">
                                        {timeSlots.length > 0 ? (
                                            timeSlots.map((slot, index) => (
                                                <div key={index} className="col-6 col-md-4">
                                                    <button
                                                        type="button"
                                                        className={`btn w-100 ${formData.startTime === slot ? "btn-primary" : "btn-outline-primary"}`}
                                                        onClick={() => setFormData({ ...formData, startTime: slot })}
                                                        disabled={submitting}
                                                    >
                                                        {slot}
                                                    </button>
                                                </div>
                                            ))
                                        ) : formData.bookingDate ? (
                                            <div className="col-12 text-center text-muted">
                                                <p>No available time slots for this date</p>
                                            </div>
                                        ) : (
                                            <div className="col-12 text-center text-muted">
                                                <i className="fas fa-calendar-alt fa-2x mb-2"></i>
                                                <p>Please select a date to view available time slots</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="mb-4">
                                    <label htmlFor="notes" className="form-label">Additional Notes (Optional)</label>
                                    <textarea
                                        className="form-control"
                                        id="notes"
                                        name="notes"
                                        rows="3"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Please provide any specific details about your legal issue..."
                                        disabled={submitting}
                                    ></textarea>
                                </div>
                                
                                <div className="card bg-light mb-4">
                                    <div className="card-body">
                                        <h6 className="card-title">Booking Summary</h6>
                                        <div className="row">
                                            <div className="col-6">
                                                <small className="text-muted">Service Fee:</small>
                                                <div>
                                                    ₹{service.price || provider?.consultationFee || 0}
                                                </div>
                                            </div>
                                            <div className="col-6">
                                                <small className="text-muted">Platform Fee (15%):</small>
                                                <div>
                                                ₹{((service.price || provider?.consultationFee || 0) * 0.15).toFixed(2)}
                                                </div>
                                            </div>
                                        </div>
                                        <hr />
                                        <div className="row">
                                            <div className="col-6">
                                                <strong>Total Amount:</strong>
                                            </div>
                                            <div className="col-6">
                                                <strong>₹{calculateTotal()}</strong>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="d-grid gap-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg"
                                        disabled={submitting || !formData.bookingDate || !formData.startTime}
                                    >
                                        {submitting ? "Processing..." : (
                                            <>
                                                <i className="fas fa-calendar-check me-2"></i>Book Now
                                            </>
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => navigate("/services")}
                                    >
                                        <i className="fas fa-arrow-left me-2"></i>Back to Services
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                
                <div className="col-lg-4">
                    {/* Provider Info */}
                    {provider && (
                        <div className="card mb-4">
                            <div className="card-header">
                                <h6 className="mb-0"><i className="fas fa-user-tie me-2"></i>About the Provider</h6>
                            </div>
                            <div className="card-body">
                                <div className="text-center mb-3">
                                    <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                                         style={{ width: "60px", height: "60px", fontSize: "1.5rem" }}>
                                        <i className="fas fa-user"></i>
                                    </div>
                                    <h6 className="mt-2 mb-1">{provider.firstName} {provider.lastName}</h6>
                                    <p className="text-muted small">{provider.practiceArea || "Legal Professional"}</p>
                                </div>
                                
                                <div className="mb-3">
                                    <div className="d-flex justify-content-between">
                                        <span className="text-muted">Experience:</span>
                                        <span>{provider.experienceYears || 0}+ years</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
