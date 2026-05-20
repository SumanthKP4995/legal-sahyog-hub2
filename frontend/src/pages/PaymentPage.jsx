import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function PaymentPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const bookingId = searchParams.get("bookingId");
    
    const [booking, setBooking] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("UPI");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        if (bookingId) {
            loadBookingDetails();
        }
    }, [bookingId, user, navigate]);

    const loadBookingDetails = async () => {
        try {
            const res = await api.get(`/bookings/${bookingId}`);
            setBooking(res.data);
        } catch (error) {
            console.error("Error loading booking:", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        setProcessing(true);
        try {
            await api.post("/payments", {
                bookingId: booking.id,
                paymentMethod: paymentMethod,
                amount: booking.totalAmount
            });
            setPaymentSuccess(true);
            setTimeout(() => {
                navigate("/dashboard/user");
            }, 3000);
        } catch (error) {
            console.error("Payment error:", error);
            alert("Payment failed. Please try again.");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return <div className="container py-5 text-center">Loading...</div>;
    }

    if (paymentSuccess) {
        return (
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-6 text-center">
                        <div className="success-icon bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                             style={{ width: "80px", height: "80px", fontSize: "2rem" }}>
                            <i className="fas fa-check"></i>
                        </div>
                        <h2 className="text-success">Payment Successful!</h2>
                        <p>Your booking has been confirmed. Redirecting to dashboard...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="container py-5 text-center">
                <p>Booking not found</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ marginTop: "100px" }}>
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card shadow-lg">
                        <div className="card-header bg-primary text-white">
                            <h4 className="mb-0"><i className="fas fa-credit-card me-2"></i>Payment</h4>
                        </div>
                        <div className="card-body p-5">
                            <div className="row">
                                <div className="col-md-8">
                                    <h5 className="mb-4">Select Payment Method</h5>
                                    
                                    <div className="mb-3">
                                        <div
                                            className={`payment-method-card ${paymentMethod === "UPI" ? "selected" : ""}`}
                                            onClick={() => setPaymentMethod("UPI")}
                                            style={{ border: "2px solid #e9ecef", borderRadius: "10px", padding: "20px", cursor: "pointer" }}
                                        >
                                            <i className="fas fa-mobile-alt me-2"></i> UPI
                                        </div>
                                    </div>
                                    
                                    <div className="mb-3">
                                        <div
                                            className={`payment-method-card ${paymentMethod === "CREDIT_CARD" ? "selected" : ""}`}
                                            onClick={() => setPaymentMethod("CREDIT_CARD")}
                                            style={{ border: "2px solid #e9ecef", borderRadius: "10px", padding: "20px", cursor: "pointer" }}
                                        >
                                            <i className="fas fa-credit-card me-2"></i> Credit/Debit Card
                                        </div>
                                    </div>
                                    
                                    <div className="mb-3">
                                        <div
                                            className={`payment-method-card ${paymentMethod === "NET_BANKING" ? "selected" : ""}`}
                                            onClick={() => setPaymentMethod("NET_BANKING")}
                                            style={{ border: "2px solid #e9ecef", borderRadius: "10px", padding: "20px", cursor: "pointer" }}
                                        >
                                            <i className="fas fa-university me-2"></i> Net Banking
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="col-md-4">
                                    <div className="payment-summary bg-primary text-white p-4 rounded">
                                        <h5 className="mb-3">Payment Summary</h5>
                                        <div className="mb-2">
                                            <small>Service Fee:</small>
                                            <div className="float-end">₹{booking.service?.price || 0}</div>
                                        </div>
                                        <div className="mb-2">
                                            <small>Platform Fee:</small>
                                            <div className="float-end">₹{(booking.service?.price || 0) * 0.15}</div>
                                        </div>
                                        <hr style={{ borderColor: "rgba(255,255,255,0.3)" }} />
                                        <div className="mb-3">
                                            <strong>Total Amount:</strong>
                                            <div className="float-end"><strong>₹{booking.totalAmount || 0}</strong></div>
                                        </div>
                                        <button
                                            className="btn btn-light w-100"
                                            onClick={handlePayment}
                                            disabled={processing}
                                        >
                                            {processing ? "Processing..." : "Pay Now"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
