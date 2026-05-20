import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {   // <-- DEFAULT EXPORT
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="text-center p-5">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}
