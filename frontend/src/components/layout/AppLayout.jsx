import { Outlet, useLocation } from "react-router-dom";

const AppLayout = () => {
    const { pathname } = useLocation();

    const dashboardPages = [
        "/dashboard/user",
        "/dashboard/provider",
        "/dashboard/admin"
    ];

    const isDashboard = dashboardPages.some(p => pathname.startsWith(p));

    return (
        <main className={isDashboard ? "dashboard-wrapper" : "page-wrapper"}>
            <Outlet />
        </main>
    );
};

export default AppLayout;
