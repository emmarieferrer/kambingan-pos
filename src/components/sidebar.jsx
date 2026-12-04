import { useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useData } from "../context/DataContext";
import { 
  LayoutDashboard, ShoppingCart, Package, Wallet, TrendingUp, 
  DatabaseBackup, ScrollText, Users, UtensilsCrossed, LogOut, X
} from "lucide-react"; 

export default function Sidebar({ closeMenu, width, setWidth, isResizing, setIsResizing }) {
  const { stats } = useData();
  const isDragging = useRef(false); 
  
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isOwner = currentUser?.role === "Owner";
  const isCollapsed = width < 160;

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "/"; 
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging.current) return;
      
      let newWidth = e.clientX;
      if (newWidth < 80) newWidth = 80;
      if (newWidth > 256) newWidth = 256; 

      setWidth(newWidth); 
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        setIsResizing(false);
        document.body.style.cursor = 'default';
      }
    };

    if (isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, setWidth, setIsResizing]);

  const startResizing = (e) => {
    e.preventDefault(); 
    isDragging.current = true;
    setIsResizing(true); 
    document.body.style.cursor = 'ew-resize';
  };

  let links = [
    { path: "/pos", label: "Point of Sale", icon: <ShoppingCart size={22} /> },
  ];

  if (isOwner) {
    links = [
      { path: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={22} /> },
      { path: "/pos", label: "Point of Sale", icon: <ShoppingCart size={22} /> },
      { path: "/inventory", label: "Inventory", icon: <Package size={22} /> },
      { path: "/expenses", label: "Expenses", icon: <Wallet size={22} /> },
      { path: "/reports", label: "Reports", icon: <TrendingUp size={22} /> },
      { path: "/backups", label: "Backups", icon: <DatabaseBackup size={22} /> },
      { path: "/audit-logs", label: "Audit Logs", icon: <ScrollText size={22} /> },
      { path: "/users", label: "Users", icon: <Users size={22} /> }
    ];
  }

  return (
    <aside 
      className={`bg-brand-900 h-full flex-shrink-0 flex flex-col shadow-2xl relative select-none
        ${isResizing ? "" : "transition-all duration-300 ease-in-out"}`}
      style={{ width: width }} 
    >
      
      {/* 👇 DRAG HANDLE: Naka-lg:flex para desktop lang siya mahahawakan 👇 */}
      <div 
        onMouseDown={startResizing}
        className="hidden lg:flex absolute -right-2 top-0 w-4 h-full cursor-ew-resize z-50 group items-center justify-center"
      >
        <div className="w-1 h-12 bg-brand-500/50 group-hover:bg-brand-400 rounded-full flex items-center justify-center shadow-sm transition-colors">
          <span className="text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
             ↔
          </span>
        </div>
      </div>

      {/* HEADER */}
      <div className={`h-20 flex items-center border-b border-brand-800 overflow-hidden shrink-0 ${isCollapsed ? "justify-center px-0" : "justify-between px-6"}`}>
        <div className="flex items-center gap-3 min-w-max">
          <div className="w-10 h-10 bg-white text-brand-700 rounded-xl flex items-center justify-center shadow-md shrink-0">
            <UtensilsCrossed size={22} strokeWidth={2.5} />
          </div>
          {!isCollapsed && (
            <div>
              <p className="font-bold text-lg leading-tight tracking-tight text-white whitespace-nowrap" style={{ fontFamily: "'Playfair Display', serif" }}>
                Kambingan
              </p>
              <p className="text-[10px] text-brand-300 font-bold tracking-widest uppercase mt-0.5 whitespace-nowrap">
                Eatery
              </p>
            </div>
          )}
        </div>

        {/* 👇 MOBILE CLOSE BUTTON (X) 👇 */}
        <button onClick={closeMenu} className={`lg:hidden text-brand-300 hover:text-white p-1 rounded-lg shrink-0 ${isCollapsed ? 'hidden' : 'block'}`}>
          <X size={24} />
        </button>
      </div>
      
      {/* NAVIGATION LINKS */}
      <nav className={`flex-1 p-4 space-y-1.5 overflow-y-auto overflow-x-hidden mt-2 ${isCollapsed ? "px-2" : ""}`}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            onClick={closeMenu} // 👈 Sinasara ang drawer kapag may pinindot sa mobile
            className={({ isActive }) =>
              `flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-sm font-bold relative group/item overflow-hidden
              ${isActive ? "bg-white text-brand-900 shadow-md" : "text-brand-100 hover:bg-brand-800 hover:text-white"}
              ${isCollapsed ? "justify-center px-0" : "justify-between"}`
            }
          >
            <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}>
              <div className="min-w-[22px] flex justify-center shrink-0">
                {link.icon}
              </div>
              {!isCollapsed && <span className="whitespace-nowrap ml-1">{link.label}</span>}
            </div>
            
            {!isCollapsed && link.path === "/inventory" && stats.lowStockCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-600 text-white shrink-0">
                {stats.lowStockCount}
              </span>
            )}

            {isCollapsed && (
              <div className="absolute left-full ml-2 px-3 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-md opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all whitespace-nowrap z-50 shadow-xl border border-gray-700 pointer-events-none">
                {link.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>
      
      {/* LOGOUT BUTTON */}
      <div className={`p-4 border-t border-brand-800 mt-auto shrink-0 ${isCollapsed ? "px-2" : ""}`}>
        <button 
          onClick={handleLogout}
          className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-sm font-bold text-brand-100 hover:bg-brand-800 hover:text-white relative group/item overflow-hidden
            ${isCollapsed ? "justify-center px-0" : "gap-3"}`}
        >
          <div className="min-w-[22px] flex justify-center shrink-0">
            <LogOut size={22} />
          </div>
          {!isCollapsed && <span className="whitespace-nowrap ml-1">Logout</span>}

          {isCollapsed && (
            <div className="absolute left-full ml-2 px-3 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-md opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all whitespace-nowrap z-50 shadow-xl border border-gray-700 pointer-events-none">
              Logout
            </div>
          )}
        </button>
      </div>
      
    </aside>
  );
}