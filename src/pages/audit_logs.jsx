import { useData } from "../context/DataContext";
import { ScrollText } from "lucide-react";

export default function AuditLogs() {
  const { auditLogs } = useData();

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600">
            <ScrollText size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-brand-900">System Audit Logs</h3>
            <p className="text-sm text-brand-500">Track all activities and changes made by users</p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm">
            {/* Ginawang Green ang header para consistent sa lahat */}
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {auditLogs.map((log) => (
                <tr key={log.audit_log_id} className="hover:bg-brand-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-brand-900">{log.user_name}</td>
                  <td className="px-6 py-4 text-brand-700 font-medium">{log.action}</td>
                  <td className="px-6 py-4 text-brand-500 tabular-nums">{log.created_at}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center py-8 text-brand-400 font-medium">No audit logs recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}