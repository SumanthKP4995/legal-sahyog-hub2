import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function VideoConsultationPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const bookingId = searchParams.get("bookingId");
    
    const [booking, setBooking] = useState(null);
    const [meetingStarted, setMeetingStarted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);

    const [bookings, setBookings] = useState([]);
    const [showBookingList, setShowBookingList] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        if (bookingId) {
            loadBooking();
            setShowBookingList(false);
        } else {
            // If no bookingId, show list of available bookings
            loadUserBookings();
            setShowBookingList(true);
        }
    }, [bookingId, user, navigate]);

    const loadUserBookings = async () => {
        try {
            setLoading(true);
            const res = await api.get("/user/bookings");
            const bookingsData = res.data || [];
            // Filter only CONFIRMED bookings
            const confirmedBookings = bookingsData.filter(b => b.status === "CONFIRMED");
            setBookings(confirmedBookings);
        } catch (error) {
            console.error("Error loading bookings:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (meetingStarted) {
            initializeVideo();
        }
        return () => {
            if (localStream) {
                localStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [meetingStarted]);

    const loadBooking = async () => {
        try {
            const res = await api.get(`/bookings/${bookingId}`);
            setBooking(res.data);
        } catch (error) {
            console.error("Error loading booking:", error);
        } finally {
            setLoading(false);
        }
    };

    const initializeVideo = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            setLocalStream(stream);
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error("Error accessing media devices:", error);
            alert("Unable to access camera/microphone. Please check permissions.");
        }
    };

    const toggleMute = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = isMuted;
            });
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = isVideoOff;
            });
            setIsVideoOff(!isVideoOff);
        }
    };

    const endCall = () => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        setMeetingStarted(false);
        navigate("/dashboard/user");
    };

    const startMeeting = () => {
        setMeetingStarted(true);
    };

    if (loading) {
        return <div className="container py-5 text-center" style={{ marginTop: "100px" }}>Loading...</div>;
    }

    // Show booking list if no bookingId provided
    if (showBookingList) {
        return (
            <div className="container" style={{ marginTop: "100px" }}>
                <h2 className="mb-4">Video Consultation</h2>
                {bookings.length === 0 ? (
                    <div className="card text-center py-5">
                        <div className="card-body">
                            <i className="fas fa-video fa-4x text-muted mb-3"></i>
                            <h4 className="text-muted">No Active Consultations</h4>
                            <p className="text-muted">You don't have any confirmed bookings for video consultation.</p>
                            <Link to="/services" className="btn btn-primary">
                                <i className="fas fa-search me-2"></i>Find Services
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="card">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">
                                <i className="fas fa-video me-2"></i>Select a Consultation to Join
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="list-group">
                                {bookings.map((b) => (
                                    <div key={b.id} className="list-group-item">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <h6 className="mb-1">{b.service?.name || b.service?.title || "Legal Consultation"}</h6>
                                                <p className="mb-1 text-muted">
                                                    <i className="fas fa-user-tie me-2"></i>
                                                    {b.provider?.firstName} {b.provider?.lastName}
                                                </p>
                                                <small className="text-muted">
                                                    <i className="fas fa-calendar me-2"></i>
                                                    {new Date(b.bookingDate).toLocaleDateString()} at {b.startTime}
                                                </small>
                                            </div>
                                            <Link 
                                                to={`/video-consultation?bookingId=${b.id}`} 
                                                className="btn btn-primary"
                                            >
                                                <i className="fas fa-video me-2"></i>Join Call
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="container py-5 text-center" style={{ marginTop: "100px" }}>
                <p>Booking not found</p>
                <Link to="/video-consultation" className="btn btn-primary">View All Consultations</Link>
            </div>
        );
    }

    if (meetingStarted) {
        return (
            <div className="video-container" style={{ width: "100%", height: "100vh", background: "#1a1a1a", position: "relative", display: "flex" }}>
                {/* Remote Video (Main) */}
                <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {remoteStream ? (
                        <video 
                            ref={remoteVideoRef}
                            autoPlay
                            playsInline
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                    ) : (
                        <div className="text-center text-white">
                            <i className="fas fa-user-circle fa-5x mb-3" style={{ opacity: 0.5 }}></i>
                            <p>Waiting for participant to join...</p>
                        </div>
                    )}
                </div>

                {/* Local Video (Picture-in-Picture) */}
                <div style={{ 
                    position: "absolute", 
                    top: "20px", 
                    right: "20px", 
                    width: "300px", 
                    height: "200px",
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "3px solid white",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
                    zIndex: 1000
                }}>
                    {localStream ? (
                        <video 
                            ref={localVideoRef}
                            autoPlay
                            playsInline
                            muted
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                    ) : (
                        <div className="bg-dark text-white d-flex align-items-center justify-content-center" style={{ width: "100%", height: "100%" }}>
                            <i className="fas fa-user fa-3x"></i>
                        </div>
                    )}
                </div>

                {/* Meeting Info */}
                <div className="video-info" style={{ 
                    position: "absolute", 
                    top: "20px", 
                    left: "20px", 
                    zIndex: 1000, 
                    background: "rgba(0,0,0,0.7)", 
                    color: "white", 
                    padding: "15px 20px", 
                    borderRadius: "12px",
                    backdropFilter: "blur(10px)"
                }}>
                    <h6 className="mb-1">{booking?.service?.title || "Legal Consultation"}</h6>
                    <small>{booking?.provider?.firstName} {booking?.provider?.lastName}</small>
                </div>
                
                {/* Video Controls */}
                <div className="video-controls" style={{ 
                    position: "absolute", 
                    bottom: "30px", 
                    left: "50%", 
                    transform: "translateX(-50%)", 
                    zIndex: 1000,
                    display: "flex",
                    gap: "15px"
                }}>
                    <button 
                        className={`btn btn-lg ${isMuted ? 'btn-danger' : 'btn-light'}`}
                        onClick={toggleMute}
                        style={{ borderRadius: "50%", width: "60px", height: "60px", display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                        <i className={`fas fa-microphone${isMuted ? '-slash' : ''}`}></i>
                    </button>
                    <button 
                        className={`btn btn-lg ${isVideoOff ? 'btn-danger' : 'btn-light'}`}
                        onClick={toggleVideo}
                        style={{ borderRadius: "50%", width: "60px", height: "60px", display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                        <i className={`fas fa-video${isVideoOff ? '-slash' : ''}`}></i>
                    </button>
                    <button 
                        className="btn btn-danger btn-lg"
                        onClick={endCall}
                        style={{ borderRadius: "50%", width: "60px", height: "60px", display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                        <i className="fas fa-phone" style={{ transform: "rotate(135deg)" }}></i>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="pre-consultation" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
            <div className="consultation-ready text-center p-5">
                <div className="mb-4">
                    <i className="fas fa-video fa-4x mb-3"></i>
                    <h2>Ready to Start Consultation?</h2>
                    <p className="lead">Your legal consultation is about to begin</p>
                </div>
                
                {booking && (
                    <div className="mb-4 p-4 bg-white bg-opacity-10 rounded">
                        <h5>Consultation Details</h5>
                        <p className="mb-1"><strong>Service:</strong> {booking.service?.title || "N/A"}</p>
                        <p className="mb-1"><strong>Provider:</strong> {booking.provider?.firstName} {booking.provider?.lastName}</p>
                        <p className="mb-1"><strong>Date:</strong> {new Date(booking.bookingDate).toLocaleDateString()}</p>
                        <p className="mb-0"><strong>Time:</strong> {booking.startTime}</p>
                    </div>
                )}
                
                <div className="mb-4">
                    <h6>Before you join:</h6>
                    <ul className="list-unstyled text-start d-inline-block">
                        <li><i className="fas fa-check me-2"></i> Test your internet connection</li>
                        <li><i className="fas fa-check me-2"></i> Ensure your camera and microphone are working</li>
                        <li><i className="fas fa-check me-2"></i> Have your documents ready</li>
                        <li><i className="fas fa-check me-2"></i> Find a quiet, private space</li>
                    </ul>
                </div>
                
                <button className="btn btn-light btn-lg" onClick={startMeeting}>
                    <i className="fas fa-video me-2"></i>Start Consultation
                </button>
            </div>
        </div>
    );
}
