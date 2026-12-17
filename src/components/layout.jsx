import { useState, useEffect } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import Sidebar from "./sidebar";
import TopBar from "./topbar";
import { Menu } from "lucide-react";

export default function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem("sidebarWidth");
    return saved ? parseInt(saved, 10) : 256; 
  });
  
  const [isResizing, setIsResizing] = useState(false);
  
  const location = useLocation();
  const userJson = localStorage.getItem("currentUser");
  const user = userJson ? JSON.parse(userJson) : null;

  useEffect(() => {
    localStorage.setItem("sidebarWidth", sidebarWidth);
  }, [sidebarWidth]);

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  const getPageTitle = (path) => {
    if (path.includes("dashboard")) return "Dashboard Overview";
    if (path.includes("menu_management")) return "Menu Management";
    if (path.includes("cashier-report")) return "My Sales Report";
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
    <div className={`min-h-screen flex bg-gray-100 overflow-hidden print:bg-white print:min-h-0 print:overflow-visible relative ${isResizing ? "select-none cursor-ew-resize" : ""}`}>
      
      {/* MOBILE BACKDROP */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR WRAPPER */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 transform ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out print:hidden flex`}
        style={{ width: sidebarWidth }} 
      >
        <Sidebar 
          closeMenu={() => setIsMobileMenuOpen(false)} 
          width={sidebarWidth} 
          setWidth={setSidebarWidth} 
          isResizing={isResizing}
          setIsResizing={setIsResizing} 
        />
      </div>
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible w-full min-w-0">
        
        {/* MOBILE TOP HEADER (Hamburger) */}
        <div className="flex items-center bg-white border-b border-brand-100 z-30 lg:hidden print:hidden h-16 px-4 shrink-0">
           <button 
             onClick={() => setIsMobileMenuOpen(true)}
             className="p-2 -ml-2 text-brand-900 rounded-lg hover:bg-brand-50 transition-colors"
           >
             <Menu size={24} />
           </button>
           <span className="font-bold text-brand-900 ml-2 truncate">{getPageTitle(location.pathname)}</span>
        </div>

        {/* DESKTOP TOPBAR */}
        <div className="hidden lg:block shrink-0">
          <TopBar title={getPageTitle(location.pathname)} />
        </div>
        
        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 bg-gray-50 print:bg-white print:p-0 print:overflow-visible w-full">
          <div className="max-w-7xl mx-auto print:max-w-none w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}