import React from "react";

export default function AboutPage() {
    return (
        <div className="container-fluid" style={{ marginTop: "100px", padding: "60px 0" }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-8 mx-auto">
                        <h1 className="display-4 fw-bold text-primary mb-4 text-center">About Legal Sahyog Hub</h1>
                        <div className="card shadow-sm border-0 mb-4">
                            <div className="card-body p-5">
                                <h3 className="fw-bold mb-3">Our Mission</h3>
                                <p className="lead text-muted mb-4">
                                    Legal Sahyog Hub is dedicated to making quality legal services accessible to all citizens across India. 
                                    We connect individuals and businesses with verified legal professionals through a seamless, technology-driven platform.
                                </p>

                                <h3 className="fw-bold mb-3 mt-5">What We Offer</h3>
                                <ul className="list-unstyled">
                                    <li className="mb-3">
                                        <i className="fas fa-check-circle text-primary me-2"></i>
                                        <strong>Verified Legal Professionals:</strong> All lawyers on our platform are verified and licensed practitioners.
                                    </li>
                                    <li className="mb-3">
                                        <i className="fas fa-check-circle text-primary me-2"></i>
                                        <strong>Video Consultations:</strong> Connect with lawyers through secure video calls from anywhere.
                                    </li>
                                    <li className="mb-3">
                                        <i className="fas fa-check-circle text-primary me-2"></i>
                                        <strong>Multiple Practice Areas:</strong> From criminal law to corporate law, we cover all legal domains.
                                    </li>
                                    <li className="mb-3">
                                        <i className="fas fa-check-circle text-primary me-2"></i>
                                        <strong>Legal Literacy Resources:</strong> Educational content to help you understand your rights and legal processes.
                                    </li>
                                    <li className="mb-3">
                                        <i className="fas fa-check-circle text-primary me-2"></i>
                                        <strong>Transparent Pricing:</strong> Clear pricing with no hidden charges.
                                    </li>
                                </ul>

                                <h3 className="fw-bold mb-3 mt-5">Why Choose Us</h3>
                                <p className="text-muted">
                                    We understand that legal issues can be overwhelming. That's why we've built a platform that makes it easy 
                                    to find the right legal help, book consultations, and access legal information—all in one place. 
                                    Our commitment to quality, transparency, and accessibility sets us apart.
                                </p>

                                <div className="row mt-5">
                                    <div className="col-md-4 text-center mb-4">
                                        <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                             style={{ width: "80px", height: "80px" }}>
                                            <i className="fas fa-users text-primary" style={{ fontSize: "2rem" }}></i>
                                        </div>
                                        <h5 className="fw-bold">1000+</h5>
                                        <p className="text-muted">Verified Lawyers</p>
                                    </div>
                                    <div className="col-md-4 text-center mb-4">
                                        <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                             style={{ width: "80px", height: "80px" }}>
                                            <i className="fas fa-handshake text-primary" style={{ fontSize: "2rem" }}></i>
                                        </div>
                                        <h5 className="fw-bold">5000+</h5>
                                        <p className="text-muted">Satisfied Clients</p>
                                    </div>
                                    <div className="col-md-4 text-center mb-4">
                                        <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                             style={{ width: "80px", height: "80px" }}>
                                            <i className="fas fa-star text-primary" style={{ fontSize: "2rem" }}></i>
                                        </div>
                                        <h5 className="fw-bold">4.8/5</h5>
                                        <p className="text-muted">Average Rating</p>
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

