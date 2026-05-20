import { Route, Routes } from "react-router-dom";
import ScrollToTop from "./components/layout/ScrollToTop.jsx";
import Navbar from "./components/ui/Navbar.jsx";
import Footer from "./components/ui/Footer.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import LegalChatbot from "./components/chatbot/LegalChatbot.jsx";

import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import FeedbackPage from "./pages/FeedbackPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LegalLiteracyPage from "./pages/LegalLiteracyPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyBookingsPage from "./pages/MyBookingsPage.jsx";
import PaymentPage from "./pages/PaymentPage.jsx";
import ProviderDashboardPage from "./pages/ProviderDashboardPage.jsx";
import ProviderProfilePage from "./pages/ProviderProfilePage.jsx";
import ProviderRegisterPage from "./pages/ProviderRegisterPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import ServiceDetailPage from "./pages/ServiceDetailPage.jsx";
import UserDashboardPage from "./pages/UserDashboardPage.jsx";
import VideoConsultationPage from "./pages/VideoConsultationPage.jsx";

const App = () => (
    <>
        <Navbar />
        <ScrollToTop />

        <Routes>
            {/* root route explicitly mapped */}
            <Route path="/" element={<LandingPage />} />

            <Route path="/services" element={<ServicesPage />} />
            <Route path="/service/:id" element={<ServiceDetailPage />} />
            <Route path="/provider/:id" element={<ProviderProfilePage />} />
            <Route path="/legal-literacy" element={<LegalLiteracyPage />} />
            <Route path="/about" element={<AboutPage />} />

            <Route
                path="/booking"
                element={
                    <ProtectedRoute>
                        <BookingPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/my-bookings"
                element={
                    <ProtectedRoute>
                        <MyBookingsPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/payment"
                element={
                    <ProtectedRoute>
                        <PaymentPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/feedback"
                element={
                    <ProtectedRoute>
                        <FeedbackPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/video-consultation"
                element={
                    <ProtectedRoute>
                        <VideoConsultationPage />
                    </ProtectedRoute>
                }
            />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/providers/register" element={<ProviderRegisterPage />} />

            <Route
                path="/dashboard/user"
                element={
                    <ProtectedRoute>
                        <UserDashboardPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/dashboard/provider"
                element={
                    <ProtectedRoute>
                        <ProviderDashboardPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/dashboard/admin"
                element={
                    <ProtectedRoute>
                        <AdminDashboardPage />
                    </ProtectedRoute>
                }
            />
        </Routes>

        <Footer />
        <LegalChatbot />
    </>
);

export default App;
