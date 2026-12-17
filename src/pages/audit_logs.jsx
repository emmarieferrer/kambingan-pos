import { useState, useMemo } from "react";
import { Search, ScrollText, X } from "lucide-react";
import { useData } from "../context/DataContext";

export default function AuditLogs() {
  const { auditLogs } = useData();
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const filteredLogs = useMemo(() => {
    return (auditLogs || []).filter((log) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        (log.user_name || "").toLowerCase().includes(q) ||
        (log.action || "").toLowerCase().includes(q);

      let matchDate = true;
      if (selectedDate) {
        const d = new Date(log.created_at);
        if (!isNaN(d)) {
          const logDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          matchDate = logDate === selectedDate;
        }
      }

      return matchSearch && matchDate;
    });
  }, [auditLogs, search, selectedDate]);

  return (
    <div className="fade-in relative">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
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

        {/* Search + Date Filter — same size/style ng Expenses date picker */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by user or action (e.g. Genie, Deleted)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-11 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-900 p-1"
                title="Clear Search"
              >
                <X size={16} strokeWidth={3} />
              </button>
            )}
          </div>

          {/* Date picker */}
          <div className="relative w-full sm:w-auto">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className={`input-field w-full sm:w-auto ${selectedDate ? "pr-9" : ""}`}
              title="Filter by date"
            />
            {selectedDate && (
              <button
                onClick={() => setSelectedDate("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-900 p-1"
                title="Clear Date Filter"
              >
                <X size={16} strokeWidth={3} />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto w-full rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4 text-right">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-10 text-brand-400">
                    No audit logs found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.audit_log_id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand-900">{log.user_name}</td>
                    <td className="px-6 py-4 text-brand-700">{log.action}</td>
                    <td className="px-6 py-4 text-right text-brand-600 tabular-nums">
                      {log.created_at}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}