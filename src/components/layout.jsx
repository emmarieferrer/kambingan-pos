import { Outlet, Navigate, useLocation } from "react-router-dom";
import Sidebar from "./sidebar";
import TopBar from "./topbar";

export default function Layout() {
  const location = useLocation();
  const userJson = localStorage.getItem("currentUser");
  const user = userJson ? JSON.parse(userJson) : null;

  // If not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Determine page title based on route
  const getPageTitle = (path) => {
    if (path.includes("dashboard")) return "Dashboard Overview";
    if (path.includes("pos")) return "Point of Sale (POS)";
    if (path.includes("inventory")) return "Inventory Management";
    if (path.includes("expenses")) return "Expenses & Closing";
    if (path.includes("reports")) return "Business Reports";
    if (path.includes("backups")) return "Database Backups";
    if (path.includes("users")) return "User Management";
    return "Kambingan System";
  };

  return (
    <div className="min-h-screen flex bg-gray-100 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <TopBar user={user} title={getPageTitle(location.pathname)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <Outlet /> {/* This is where the page components render */}
          </div>
        </main>
      </div>
    </div>
  );
}