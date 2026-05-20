import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api.js";

export default function ProviderRegisterPage() {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        barCouncilNumber: "",
        practiceArea: "",
        experienceYears: "",
        qualification: "",
        bio: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        consultationFee: ""
    });
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setLoading(true);

        if (formData.password.length < 6) {
            setErr("Password must be at least 6 characters long");
            setLoading(false);
            return;
        }

        try {
            await api.post("/auth/register/provider", formData);
            navigate("/login");
        } catch (error) {
            setErr(error?.response?.data?.message || error?.message || "Error registering as provider");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-md-10 col-lg-8">
                    <div className="card shadow-lg">
                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <i className="fas fa-gavel text-success mb-3" style={{ fontSize: "3rem" }}></i>
                                <h3 className="fw-bold text-success">Legal Professional Registration</h3>
                                <p className="text-muted">Join our network of verified legal professionals</p>
                            </div>
                            
                            {err && <div className="alert alert-danger">{err}</div>}
                            
                            <form onSubmit={handleSubmit}>
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="firstName" className="form-label">First Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="firstName"
                                            name="firstName"
                                            value={formData.firstName}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="lastName" className="form-label">Last Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="lastName"
                                            name="lastName"
                                            value={formData.lastName}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="email" className="form-label">Email Address</label>
                                    <div className="input-group">
                                        <span className="input-group-text">
                                            <i className="fas fa-envelope"></i>
                                        </span>
                                        <input
                                            type="email"
                                            className="form-control"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="phone" className="form-label">Phone Number</label>
                                    <div className="input-group">
                                        <span className="input-group-text">
                                            <i className="fas fa-phone"></i>
                                        </span>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="password" className="form-label">Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text">
                                            <i className="fas fa-lock"></i>
                                        </span>
                                        <input
                                            type="password"
                                            className="form-control"
                                            id="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                    <div className="form-text">Password must be at least 6 characters long</div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="barCouncilNumber" className="form-label">Bar Council Number</label>
                                    <div className="input-group">
                                        <span className="input-group-text">
                                            <i className="fas fa-id-card"></i>
                                        </span>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="barCouncilNumber"
                                            name="barCouncilNumber"
                                            value={formData.barCouncilNumber}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                    <div className="form-text">Your Bar Council of India registration number</div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="practiceArea" className="form-label">Area of Expertise</label>
                                    <select
                                        className="form-select"
                                        id="practiceArea"
                                        name="practiceArea"
                                        value={formData.practiceArea}
                                        onChange={handleChange}
                                        required
                                        disabled={loading}
                                    >
                                        <option value="">Select your area of expertise</option>
                                        <option value="Criminal Law">Criminal Law</option>
                                        <option value="Civil Law">Civil Law</option>
                                        <option value="Family Law">Family Law</option>
                                        <option value="Corporate Law">Corporate Law</option>
                                        <option value="Property Law">Property Law</option>
                                        <option value="Tax Law">Tax Law</option>
                                        <option value="Immigration Law">Immigration Law</option>
                                        <option value="Intellectual Property">Intellectual Property</option>
                                        <option value="Labor Law">Labor Law</option>
                                        <option value="Constitutional Law">Constitutional Law</option>
                                        <option value="Banking Law">Banking Law</option>
                                        <option value="Environmental Law">Environmental Law</option>
                                        <option value="Healthcare Law">Healthcare Law</option>
                                        <option value="Real Estate Law">Real Estate Law</option>
                                        <option value="Employment Law">Employment Law</option>
                                        <option value="Contract Law">Contract Law</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <div className="form-text">Select your primary area of legal expertise</div>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="consultationFee" className="form-label">
                                        Consultation Fee (₹)
                                    </label>

                                    <div className="input-group">
                                        <span className="input-group-text">
                                            <i className="fas fa-rupee-sign"></i>
                                        </span>

                                        <input
                                            type="number"
                                            className="form-control"
                                            id="consultationFee"
                                            name="consultationFee"
                                            value={formData.consultationFee}
                                            onChange={handleChange}
                                            required
                                            disabled={loading}
                                            placeholder="Enter consultation fee"
                                        />
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="experienceYears" className="form-label">Years of Experience</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        id="experienceYears"
                                        name="experienceYears"
                                        value={formData.experienceYears}
                                        onChange={handleChange}
                                        min="0"
                                        disabled={loading}
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="qualification" className="form-label">Educational Qualification</label>
                                    <textarea
                                        className="form-control"
                                        id="qualification"
                                        name="qualification"
                                        rows="3"
                                        value={formData.qualification}
                                        onChange={handleChange}
                                        placeholder="List your degrees and certifications"
                                        disabled={loading}
                                    ></textarea>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="bio" className="form-label">Professional Bio</label>
                                    <textarea
                                        className="form-control"
                                        id="bio"
                                        name="bio"
                                        rows="3"
                                        value={formData.bio}
                                        onChange={handleChange}
                                        placeholder="Tell us about your professional background and expertise"
                                        disabled={loading}
                                    ></textarea>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="address" className="form-label">Office Address</label>
                                    <textarea
                                        className="form-control"
                                        id="address"
                                        name="address"
                                        rows="2"
                                        value={formData.address}
                                        onChange={handleChange}
                                        disabled={loading}
                                    ></textarea>
                                </div>
                                
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="city" className="form-label">City</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="city"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            disabled={loading}
                                        />
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="state" className="form-label">State</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="state"
                                            name="state"
                                            value={formData.state}
                                            onChange={handleChange}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <label htmlFor="pincode" className="form-label">Pincode</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="pincode"
                                        name="pincode"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        disabled={loading}
                                    />
                                </div>
                                
                                <div className="alert alert-info">
                                    <i className="fas fa-info-circle me-2"></i>
                                    <strong>Verification Process:</strong> After registration, you'll need to upload your Bar Council certificate and other documents for verification. Your account will be activated once verification is complete.
                                </div>
                                
                                <div className="mb-3 form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="agreeTerms"
                                        required
                                        disabled={loading}
                                    />
                                    <label className="form-check-label" htmlFor="agreeTerms">
                                        I agree to the <a href="#" className="text-primary">Terms and Conditions</a> and <a href="#" className="text-primary">Provider Agreement</a>
                                    </label>
                                </div>
                                
                                <button
                                    type="submit"
                                    className="btn btn-success w-100 mb-3"
                                    disabled={loading}
                                >
                                    {loading ? "Registering..." : (
                                        <>
                                            <i className="fas fa-user-plus me-2"></i>Register as Provider
                                        </>
                                    )}
                                </button>
                            </form>
                            
                            <div className="text-center">
                                <p className="mb-2">Already have an account?</p>
                                <Link to="/login" className="btn btn-outline-primary">
                                    <i className="fas fa-sign-in-alt me-2"></i>Sign In
                                </Link>
                            </div>
                            
                            <hr className="my-4" />
                            
                            <div className="text-center">
                                <p className="text-muted small">Looking for legal services?</p>
                                <Link to="/register" className="btn btn-outline-primary btn-sm">
                                    <i className="fas fa-user me-2"></i>Register as User
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
