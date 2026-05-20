import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="text-white mt-5 py-5" style={{ backgroundColor: "#1a237e" }}>
            <div className="container">
                <div className="row">
                    <div className="col-md-4 mb-4 mb-md-0">
                        <h5 className="fw-bold mb-3">Legal Sahyog Hub</h5>
                        <p className="text-white-50">
                            Connecting citizens with quality legal services across India.
                        </p>
                    </div>
                    <div className="col-md-4 mb-4 mb-md-0">
                        <h5 className="fw-bold mb-3">Quick Links</h5>
                        <ul className="list-unstyled">
                            <li className="mb-2">
                                <Link to="/services" className="text-white-50 text-decoration-none">
                                    <i className="fas fa-chevron-right me-2"></i>Services
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/legal-literacy" className="text-white-50 text-decoration-none">
                                    <i className="fas fa-chevron-right me-2"></i>Legal Literacy
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/login" className="text-white-50 text-decoration-none">
                                    <i className="fas fa-chevron-right me-2"></i>Login
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/register" className="text-white-50 text-decoration-none">
                                    <i className="fas fa-chevron-right me-2"></i>Register
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div className="col-md-4">
                        <h5 className="fw-bold mb-3">Contact</h5>
                        <ul className="list-unstyled">
                            <li className="mb-2 text-white-50">
                                <i className="fas fa-envelope me-2"></i>support@legalsahyog.com
                            </li>
                            <li className="mb-2 text-white-50">
                                <i className="fas fa-phone me-2"></i>+91 9876543210
                            </li>
                        </ul>
                    </div>
                </div>
                <hr className="my-4" style={{ borderColor: "rgba(255,255,255,0.2)" }} />
                <div className="text-center text-white-50">
                    <p className="mb-0">© {new Date().getFullYear()} Legal Sahyog Hub. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
