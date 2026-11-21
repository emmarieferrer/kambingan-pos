import { NavLink } from "react-router-dom";
import { useData } from "../context/DataContext";

export default function Sidebar() {
  const { stats } = useData();
  
  const links = [
    { path: "/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/pos", label: "Point of Sale", icon: "🛒" },
    { path: "/inventory", label: "Inventory", icon: "📦" },
    { path: "/expenses", label: "Expenses", icon: "💰" },
    { path: "/reports", label: "Reports", icon: "📈" },
    { path: "/backups", label: "Backups", icon: "💾" },
    { path: "/users", label: "Users", icon: "👥" },
  ];

  return (
    <aside className="w-64 bg-brand-900 text-white flex-shrink-0 flex flex-col hidden md:flex shadow-2xl z-20">
      <div className="h-20 px-6 flex items-center gap-3 border-b border-brand-800/50">
        <div className="w-10 h-10 bg-white text-brand-900 rounded-full flex items-center justify-center text-xl font-bold shadow-md">
          🐐
        </div>
        <div>
          <p className="font-bold text-lg leading-tight tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>Kambingan</p>
          <p className="text-[10px] text-brand-300 font-bold tracking-widest uppercase mt-0.5">Eatery</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                isActive
                  ? "bg-white text-brand-900 shadow-md transform translate-x-1"
                  : "text-brand-100 hover:bg-brand-800 hover:text-white"
              }`
            }
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{link.icon}</span>
              {link.label}
            </div>
            {/* Low stock badge */}
            {link.path === "/inventory" && stats.lowStockCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                {stats.lowStockCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-6 border-t border-brand-800/50">
        <p className="text-[10px] text-brand-400 text-center font-medium uppercase tracking-widest">
          &copy; 2026 Kambingan Eatery
        </p>
      </div>
    </aside>
  );
}