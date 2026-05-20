import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api.js";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user if token exists
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            setLoading(false);
            return;
        }

        api.get("/auth/me")
            .then(res => setUser(res.data))
            .catch(() => {
                localStorage.removeItem("token");
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    // LOGIN FUNCTION (returns role)
    const login = async (email, password) => {
        const res = await api.post("/auth/login", { email, password });

        // Save token
        localStorage.setItem("token", res.data.token);

        // Load profile
        const meRes = await api.get("/auth/me");
        setUser(meRes.data);

        return res.data; // <-- IMPORTANT (role is returned)
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    const register = async (data) => {
        const res = await api.post("/auth/register/user", data);
        return res.data;
    };

    return (
        <AuthContext.Provider
            value={{ user, login, logout, register, loading }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
