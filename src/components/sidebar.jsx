import { NavLink } from "react-router-dom";
import { useData } from "../context/DataContext";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Wallet, 
  TrendingUp, 
  DatabaseBackup, 
  ScrollText, 
  Users,
  UtensilsCrossed,
  LogOut
} from "lucide-react"; 

export default function Sidebar() {
  const { stats } = useData();
  
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isOwner = currentUser?.role === "Owner";

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "/"; 
  };

  let links = [
    { path: "/pos", label: "Point of Sale", icon: <ShoppingCart size={20} /> },
  ];

  if (isOwner) {
    links = [
      { path: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
      { path: "/pos", label: "Point of Sale", icon: <ShoppingCart size={20} /> },
      { path: "/inventory", label: "Inventory", icon: <Package size={20} /> },
      { path: "/expenses", label: "Expenses", icon: <Wallet size={20} /> },
      { path: "/reports", label: "Reports", icon: <TrendingUp size={20} /> },
      { path: "/backups", label: "Backups", icon: <DatabaseBackup size={20} /> },
      { path: "/audit-logs", label: "Audit Logs", icon: <ScrollText size={20} /> },
      { path: "/users", label: "Users", icon: <Users size={20} /> }
    ];
  }

  return (
    <aside className="w-64 bg-brand-900 flex-shrink-0 flex-col hidden md:flex shadow-2xl z-20 border-r border-brand-800 print:hidden">
      
      {/* HEADER */}
      <div className="h-20 px-6 flex items-center gap-3 border-b border-brand-800">
        <div className="w-10 h-10 bg-white text-brand-700 rounded-xl flex items-center justify-center shadow-md">
          <UtensilsCrossed size={22} strokeWidth={2.5} />
        </div>
        <div>
          <p className="font-bold text-lg leading-tight tracking-tight text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
            Kambingan
          </p>
          <p className="text-[10px] text-brand-300 font-bold tracking-widest uppercase mt-0.5">
            Eatery
          </p>
        </div>
      </div>
      
      {/* NAVIGATION LINKS */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto mt-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 text-sm font-bold ${
                isActive
                  ? "bg-white text-brand-900 shadow-md"
                  : "text-brand-100 hover:bg-brand-800 hover:text-white"
              }`
            }
          >
            <div className="flex items-center gap-3">
              {link.icon}
              {link.label}
            </div>
            
            {link.path === "/inventory" && stats.lowStockCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-600 text-white">
                {stats.lowStockCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      
      {/* 👇 LOGOUT BUTTON NA KAPAREHO NG STYLE NG NAVIGATION 👇 */}
      <div className="p-4 border-t border-brand-800 mt-auto">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-bold text-brand-100 hover:bg-brand-800 hover:text-white"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
      
    </aside>
  );
}