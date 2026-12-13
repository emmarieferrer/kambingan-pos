import { useState } from "react";
import { useData } from "../context/DataContext";
import { ScrollText, Search, X } from "lucide-react";

export default function AuditLogs() {
  const { auditLogs } = useData();
  
  const [searchTerm, setSearchTerm] = useState("");
  
  // 👇 FIX: Gamitin ang local date imbes na UTC
  const getLocalDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [filterDate, setFilterDate] = useState(getLocalDate());

  const filteredLogs = auditLogs.filter((log) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      log.user_name.toLowerCase().includes(searchLower) || 
      log.action.toLowerCase().includes(searchLower);
      
    let matchesDate = true;
    if (filterDate) {
      const logDate = new Date(log.created_at).toLocaleDateString("en-PH", { 
        month: "short", day: "numeric", year: "numeric" 
      });
      const filterDateFormatted = new Date(filterDate + "T00:00:00").toLocaleDateString("en-PH", { 
        month: "short", day: "numeric", year: "numeric" 
      });
      matchesDate = logDate === filterDateFormatted;
    }

    if (searchTerm.length > 0) {
      return matchesSearch;
    } else {
      return matchesDate;
    }
  });

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 shrink-0">
              <ScrollText size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-brand-900">System Audit Logs</h3>
              <p className="text-sm text-brand-500">Track all activities and changes made by users</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6 bg-brand-50 p-4 rounded-xl border border-brand-100">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by user or action (e.g. Genie, Deleted)..." 
              className="input-field pl-10 py-2.5"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative w-full sm:w-56">
            <input 
              type="date" 
              className={`input-field py-2.5 w-full ${filterDate ? "pr-9" : ""}`}
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              title="Filter by date"
            />
            {filterDate && (
              <button 
                onClick={() => setFilterDate("")} 
                className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-900 p-1"
                title="Clear Date Filter"
              >
                <X size={16} strokeWidth={3} />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {filteredLogs.map((log) => (
                <tr key={log.audit_log_id} className="hover:bg-brand-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-brand-900">{log.user_name}</td>
                  <td className="px-6 py-4 text-brand-700 font-medium">{log.action}</td>
                  <td className="px-6 py-4 text-brand-500 tabular-nums">{log.created_at}</td>
                </tr>
              ))}
              
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center py-8 text-brand-400 font-medium">
                    No audit logs found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}