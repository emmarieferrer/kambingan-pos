import { useState } from "react";
import { useData } from "../context/DataContext";
import { ScrollText, Search } from "lucide-react";

export default function AuditLogs() {
  const { auditLogs } = useData();
  
  // States para sa Search at Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDate, setFilterDate] = useState("");

  // Logic para sa Pag-filter ng logs
  const filteredLogs = auditLogs.filter((log) => {
    // 1. Check kung tugma sa Search Term (User o Action)
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      log.user_name.toLowerCase().includes(searchLower) || 
      log.action.toLowerCase().includes(searchLower);
      
    // 2. Check kung tugma sa Date
    let matchesDate = true;
    if (filterDate) {
      // Kino-convert natin pareho sa "Dec 4, 2026" format para magtugma
      const logDate = new Date(log.created_at).toLocaleDateString("en-PH", { 
        month: "short", day: "numeric", year: "numeric" 
      });
      const filterDateFormatted = new Date(filterDate + "T00:00:00").toLocaleDateString("en-PH", { 
        month: "short", day: "numeric", year: "numeric" 
      });
      matchesDate = logDate === filterDateFormatted;
    }

    // 3. Pagsamahin ang dalawa
    if (searchTerm.length > 0) {
      return matchesSearch;
    } else {
      return matchesDate;
    }
  });

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        
        {/* HEADER */}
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

        {/* SEARCH & FILTER BAR */}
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
          <div className="w-full sm:w-48">
            <input 
              type="date" 
              className="input-field py-2.5"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              title="Filter by date"
            />
          </div>
        </div>

        {/* TABLE */}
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
              
              {/* Kapag walang nahanap */}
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