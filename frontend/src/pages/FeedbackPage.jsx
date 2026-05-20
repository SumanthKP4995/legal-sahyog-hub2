import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function FeedbackPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const bookingId = searchParams.get("bookingId");
    
    const [booking, setBooking] = useState(null);
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        if (bookingId) {
            loadBooking();
        }
    }, [bookingId, user, navigate]);

    const loadBooking = async () => {
        try {
            const res = await api.get(`/bookings/${bookingId}`);
            setBooking(res.data);
        } catch (error) {
            console.error("Error loading booking:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            alert("Please select a rating");
            return;
        }

        setSubmitting(true);
        try {
            await api.post("/reviews", {
                bookingId: booking.id,
                providerId: booking.providerId,
                rating: rating,
                reviewText: reviewText
            });
            setSubmitted(true);
            setTimeout(() => {
                navigate("/dashboard/user");
            }, 3000);
        } catch (error) {
            console.error("Error submitting feedback:", error);
            alert("Failed to submit feedback. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-6 text-center">
                        <div className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                             style={{ width: "100px", height: "100px", fontSize: "3rem" }}>
                            <i className="fas fa-check"></i>
                        </div>
                        <h2 className="text-success">Thank You!</h2>
                        <p>Your feedback has been submitted successfully.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ marginTop: "100px" }}>
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card shadow-lg">
                        <div className="card-header bg-primary text-white">
                            <h4 className="mb-0"><i className="fas fa-star me-2"></i>Share Your Feedback</h4>
                        </div>
                        <div className="card-body p-5">
                            {booking && (
                                <div className="mb-4 p-3 bg-light rounded">
                                    <h6>Consultation Details</h6>
                                    <p className="mb-0">Service: {booking.service?.title || "N/A"}</p>
                                    <p className="mb-0">Provider: {booking.provider?.firstName} {booking.provider?.lastName}</p>
                                    <p className="mb-0">Date: {new Date(booking.bookingDate).toLocaleDateString()}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-4 text-center">
                                    <label className="form-label d-block mb-3">Rate Your Experience</label>
                                    <div className="star-rating">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <i
                                                key={star}
                                                className={`fas fa-star ${star <= rating ? "text-warning" : "text-muted"}`}
                                                style={{ fontSize: "2rem", cursor: "pointer" }}
                                                onClick={() => setRating(star)}
                                            ></i>
                                        ))}
                                    </div>
                                    {rating > 0 && (
                                        <p className="mt-2 text-muted">
                                            {rating === 1 && "Poor"}
                                            {rating === 2 && "Fair"}
                                            {rating === 3 && "Good"}
                                            {rating === 4 && "Very Good"}
                                            {rating === 5 && "Excellent"}
                                        </p>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="reviewText" className="form-label">Write Your Review</label>
                                    <textarea
                                        className="form-control"
                                        id="reviewText"
                                        rows="5"
                                        value={reviewText}
                                        onChange={(e) => setReviewText(e.target.value)}
                                        placeholder="Share your experience with this consultation..."
                                    ></textarea>
                                </div>

                                <div className="d-grid gap-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg"
                                        disabled={submitting || rating === 0}
                                    >
                                        {submitting ? "Submitting..." : "Submit Feedback"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => navigate("/dashboard/user")}
                                    >
                                        Skip for Now
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
