import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function LandingPage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const fallbackCategories = [
        { id: 1, name: "Criminal Law", description: "Legal assistance for criminal cases and proceedings", icon: "gavel" },
        { id: 2, name: "Civil Law", description: "Civil disputes, property matters, and contractual issues", icon: "balance-scale" },
        { id: 3, name: "Family Law", description: "Divorce, custody, marriage, and family disputes", icon: "heart" },
        { id: 4, name: "Corporate Law", description: "Business law, company formation, and corporate governance", icon: "building" },
        { id: 5, name: "Property Law", description: "Real estate transactions and property disputes", icon: "home" },
        { id: 6, name: "Tax Law", description: "Income tax, GST, and other tax-related matters", icon: "calculator" },
        { id: 7, name: "Immigration Law", description: "Visa, citizenship, and immigration services", icon: "passport" },
        { id: 8, name: "Intellectual Property", description: "Patents, trademarks, and copyright issues", icon: "lightbulb" },
        { id: 9, name: "Labor Law", description: "Employment disputes and labor rights", icon: "briefcase" },
        { id: 10, name: "Constitutional Law", description: "Fundamental rights and constitutional matters", icon: "flag" }
    ];

    const [categories, setCategories] = useState(fallbackCategories);
    const [legalContent, setLegalContent] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);

    useEffect(() => {
        setCategoriesLoading(true);

        api.get("/categories")
            .catch(() => api.get("/public/categories"))
            .then(res => {
                const data = res.data || [];
                if (data.length) setCategories(data);
            })
            .finally(() => setCategoriesLoading(false));

        api.get("/legal-content")
            .then(res => setLegalContent(res.data || []))
            .catch(() => {});
    }, []);

    const getCategoryIcon = (name) => {
        const icons = {
            "Criminal Law": "gavel",
            "Civil Law": "balance-scale",
            "Family Law": "heart",
            "Corporate Law": "building",
            "Property Law": "home",
            "Tax Law": "calculator",
            "Immigration Law": "passport",
            "Intellectual Property": "lightbulb",
            "Labor Law": "briefcase",
            "Constitutional Law": "flag"
        };
        return icons[name] || "gavel";
    };

    return (
        <>
            {/* HERO - FULL WIDTH */}
            <section
                className="hero-section d-flex align-items-center"
                style={{
                    minHeight: "100vh",
                    background: "#e8eaf6",
                    position: "relative",
                    overflow: "hidden",
                    paddingTop: "80px",
                    paddingBottom: "80px"
                }}
            >
                {/* ⬇⬇ content above icon & clickable */}
                <div className="container" style={{ position: "relative", zIndex: 2 }}>
                    <div className="row align-items-center">
                        <div className="col-lg-7">
                            <h1
                                className="fw-bold mb-4"
                                style={{ color: "#1a237e", fontSize: "3.2rem" }}
                            >
                                Your Legal Partner in India
                            </h1>

                            <p
                                className="lead mb-4"
                                style={{
                                    fontSize: "1.2rem",
                                    color: "#424242",
                                    maxWidth: "650px"
                                }}
                            >
                                Connect with verified legal professionals for quality legal
                                services. Get expert advice, document assistance, and legal
                                representation at your fingertips.
                            </p>

                            <div className="d-flex gap-3 flex-wrap mt-4">
                                {/* GET STARTED → /register */}
                                {!user && (
                                    <button
                                        type="button"
                                        onClick={() => navigate("/register")}
                                        className="btn btn-lg px-4 py-3 text-white"
                                        style={{ background: "#1a237e", borderRadius: "8px" }}
                                    >
                                        <i className="fas fa-user me-2" />
                                        Get Started
                                    </button>
                                )}

                                {/* FIND SERVICES → /services */}
                                <button
                                    type="button"
                                    onClick={() => navigate("/services")}
                                    className="btn btn-lg px-4 py-3"
                                    style={{
                                        background: "white",
                                        color: "#1a237e",
                                        border: "2px solid #1a237e",
                                        borderRadius: "8px"
                                    }}
                                >
                                    <i className="fas fa-search me-2" />
                                    Find Services
                                </button>
                            </div>
                        </div>

                        <div className="col-lg-5 d-none d-lg-block" />
                    </div>
                </div>

                {/* Background Icon */}
                <div
                    style={{
                        position: "absolute",
                        right: "5%",
                        top: "50%",
                        transform: "translateY(-50%)",
                        opacity: 0.15,
                        pointerEvents: "none", // ⬅ don't steal clicks
                        zIndex: 1
                    }}
                >
                    <i
                        className="fas fa-balance-scale"
                        style={{ fontSize: "20rem", color: "#9e9e9e" }}
                    />
                </div>
            </section>

            {/* SERVICES */}
            <section className="py-5" style={{ background: "#f8f9fa" }}>
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold text-primary">Our Legal Services</h2>
                        <p className="lead text-muted">
                            Professional legal assistance across various practice areas
                        </p>
                    </div>

                    <div className="row g-4">
                        {categoriesLoading ? (
                            <div className="col-12 text-center py-5">
                                <div className="spinner-border text-primary" />
                            </div>
                        ) : (
                            categories.slice(0, 6).map((c, i) => (
                                <div className="col-md-4" key={i}>
                                    <div className="card h-100 shadow-sm border-0 text-center p-4">
                                        <div className="mb-3">
                                            <div
                                                className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                                                style={{ width: "80px", height: "80px" }}
                                            >
                                                <i
                                                    className={`fas fa-${getCategoryIcon(c.name)}`}
                                                    style={{ fontSize: "2.5rem" }}
                                                />
                                            </div>
                                        </div>
                                        <h5 className="fw-bold">{c.name}</h5>
                                        <p className="text-muted">{c.description}</p>
                                        <Link
                                            className="btn btn-outline-primary"
                                            to={`/services?category=${c.id}`}
                                        >
                                            View Services
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-5">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold text-primary">
                            Why Choose Legal Sahyog Hub?
                        </h2>
                        <p className="lead text-muted">
                            Experience the best in legal services
                        </p>
                    </div>

                    <div className="row g-4">
                        {[
                            { icon: "shield-alt", title: "Verified Professionals" },
                            { icon: "video", title: "Video Consultations" },
                            { icon: "star", title: "Quality Assurance" }
                        ].map((item, i) => (
                            <div className="col-md-4" key={i}>
                                <div className="text-center h-100 p-4">
                                    <div
                                        className="rounded-circle mx-auto mb-4 d-flex align-items-center justify-content-center"
                                        style={{
                                            width: "100px",
                                            height: "100px",
                                            background:
                                                "linear-gradient(135deg, #667eea, #764ba2)"
                                        }}
                                    >
                                        <i
                                            className={`fas fa-${item.icon} text-white`}
                                            style={{ fontSize: "3rem" }}
                                        />
                                    </div>
                                    <h4 className="fw-bold">{item.title}</h4>
                                    <p className="text-muted">
                                        {item.title === "Verified Professionals" &&
                                            "All legal professionals are verified and licensed practitioners."}
                                        {item.title === "Video Consultations" &&
                                            "Connect with lawyers through secure online consultations."}
                                        {item.title === "Quality Assurance" &&
                                            "Ensure consistently high legal standards."}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* LEGAL LITERACY */}
            <section className="py-5" style={{ background: "#f8f9fa" }}>
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold text-primary">Legal Literacy Center</h2>
                        <p className="lead">Empower yourself with legal knowledge</p>
                    </div>

                    <div className="row g-4">
                        {legalContent.length ? (
                            legalContent.slice(0, 3).map((content) => (
                                <div className="col-md-4" key={content.id}>
                                    <div className="card h-100 shadow-sm border-0">
                                        <div className="card-body">
                                            <span className="badge bg-primary">
                                                {content.contentType}
                                            </span>
                                            <h5 className="mt-2">{content.title}</h5>
                                            <p className="text-muted">
                                                {(content.content || "").substring(0, 100)}...
                                            </p>
                                            <Link
                                                to="/legal-literacy"
                                                className="btn btn-outline-primary btn-sm"
                                            >
                                                Read More
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12 text-center">
                                <Link to="/legal-literacy" className="btn btn-primary">
                                    Visit Legal Literacy Center
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
