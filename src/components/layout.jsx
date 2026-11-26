import { Outlet, Navigate, useLocation } from "react-router-dom";
import Sidebar from "./sidebar";
import TopBar from "./topbar";

export default function Layout() {
  const location = useLocation();
  const userJson = localStorage.getItem("currentUser");
  const user = userJson ? JSON.parse(userJson) : null;

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  const getPageTitle = (path) => {
    if (path.includes("dashboard")) return "Dashboard Overview";
    if (path.includes("pos")) return "Point of Sale (POS)";
    if (path.includes("inventory")) return "Inventory Management";
    if (path.includes("expenses")) return "Expenses & Closing";
    if (path.includes("reports")) return "Business Reports";
    if (path.includes("backups")) return "Database Backups";
    if (path.includes("users")) return "User Management";
    if (path.includes("audit-logs")) return "Audit Logs";
    return "Kambingan System";
  };

  return (
    <div className="min-h-screen flex bg-gray-100 overflow-hidden print:bg-white print:min-h-0 print:overflow-visible">
      <Sidebar />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible">
        <TopBar title={getPageTitle(location.pathname)} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50 print:bg-white print:p-0 print:overflow-visible">
          <div className="max-w-7xl mx-auto print:max-w-none">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}