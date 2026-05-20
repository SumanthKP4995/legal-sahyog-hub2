import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setLoading(true);

        try {
            const response = await login(email, password);
            
            // Get the role from the response (backend returns ROLE_ADMIN, ROLE_PROVIDER, or ROLE_USER)
            const role = response?.role;
            
            // Redirect based on role
            if (role) {
                const roleUpper = role.toUpperCase();
                if (roleUpper.includes("ADMIN")) {
                    navigate("/dashboard/admin");
                } else if (roleUpper.includes("PROVIDER")) {
                    navigate("/dashboard/provider");
                } else if (roleUpper.includes("USER")) {
                    navigate("/dashboard/user");
                } else {
                    // If role is not recognized, default to user dashboard
                    navigate("/dashboard/user");
                }
            } else {
                // If no role in response, default to user dashboard
                navigate("/dashboard/user");
            }
        } catch (error) {
            setErr(error?.response?.data?.message || error?.message || "Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5" style={{ minHeight: "calc(100vh - 200px)", display: "flex", alignItems: "center" }}>
            <div className="row justify-content-center w-100">
                <div className="col-md-5 col-lg-4">
                    <div className="card shadow-lg border-0 fade-in">
                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <div className="mb-3">
                                    <i className="fas fa-balance-scale text-primary" style={{ fontSize: "3.5rem" }}></i>
                                </div>
                                <h3 className="fw-bold text-primary mb-2">Legal Sahyog Hub</h3>
                                <p className="text-muted">Sign in to your account</p>
                            </div>
                            
                            {err && (
                                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                                    <i className="fas fa-exclamation-circle me-2"></i>
                                    {err}
                                    <button type="button" className="btn-close" onClick={() => setErr(null)}></button>
                                </div>
                            )}
                            
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="email" className="form-label fw-semibold">
                                        <i className="fas fa-envelope me-2 text-primary"></i>Email Address
                                    </label>
                                    <input
                                        type="email"
                                        className="form-control form-control-lg"
                                        id="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                
                                <div className="mb-4">
                                    <label htmlFor="password" className="form-label fw-semibold">
                                        <i className="fas fa-lock me-2 text-primary"></i>Password
                                    </label>
                                    <input
                                        type="password"
                                        className="form-control form-control-lg"
                                        id="password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                
                                <div className="mb-3 form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="rememberMe"
                                    />
                                    <label className="form-check-label" htmlFor="rememberMe">
                                        Remember me
                                    </label>
                                </div>
                                
                                <button
                                    type="submit"
                                    className="btn btn-primary btn-lg w-100 mb-3"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Logging in...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-sign-in-alt me-2"></i>Sign In
                                        </>
                                    )}
                                </button>
                            </form>
                            
                            <div className="text-center mt-4">
                                <p className="mb-2 text-muted">
                                    Don't have an account?{" "}
                                    <a href="/register" className="text-primary fw-semibold text-decoration-none">
                                        Register here
                                    </a>
                                </p>
                                <hr className="my-3" />
                                <p className="mb-0 text-muted small">
                                    Are you a legal professional?{" "}
                                    <a href="/providers/register" className="text-success fw-semibold text-decoration-none">
                                        <i className="fas fa-gavel me-1"></i>Register as Provider
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
