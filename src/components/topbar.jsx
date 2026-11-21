import { useNavigate } from "react-router-dom";

export default function TopBar({ user, title }) {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    // I-force refresh at redirect pabalik sa login
    window.location.href = "/"; 
  };

  return (
    <header className="bg-white/80 backdrop-blur-md px-8 py-4 flex justify-between items-center z-10 sticky top-0 border-b border-gray-100">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">{title}</h2>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="text-sm font-medium text-gray-500 hidden sm:block">
          {new Date().toLocaleDateString("en-PH", { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
        
        <div className="flex items-center gap-4 pl-6 border-l border-gray-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-900 leading-tight">{user?.full_name}</p>
            <p className="text-xs text-brand-600 font-bold uppercase tracking-wider mt-0.5">{user?.role}</p>
          </div>
          <div className="w-10 h-10 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center font-bold text-lg border-2 border-brand-200 shadow-sm">
            {user?.full_name?.charAt(0) || "U"}
          </div>
          
          <button 
            onClick={handleLogout}
            className="ml-2 text-sm font-bold text-gray-500 hover:text-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}