import { useData } from "../context/DataContext";
import { Save, Trash2 } from "lucide-react";

export default function Backups() {
  const { backups, addBackup, deleteBackup } = useData();

  const handleBackup = async () => {
    const result = await addBackup();
    if (result?.error) {
      alert(`❌ Backup failed:\n${result.error}`);
    } else {
      alert(`✅ Database backup created successfully!\nFile: ${result.backup_filename}`);
    }
  };

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Database Backups</h3>
            <p className="text-sm text-brand-500">Secure your sales and inventory data</p>
          </div>
          <button onClick={handleBackup} className="btn-primary flex items-center gap-2">
            <Save size={18} /> Backup Now
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm">
            {/* DARK GREEN HEADER */}
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Filename</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Size</th>
                <th className="px-6 py-4">Date Created</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {backups.map((backup) => (
                <tr key={backup.backup_id} className="hover:bg-brand-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-brand-900">{backup.backup_filename}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${backup.backup_type === 'Auto' ? 'bg-brand-100 text-brand-800' : 'bg-brand-50 text-brand-700'}`}>
                      {backup.backup_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-brand-600 tabular-nums">{backup.file_size}</td>
                  <td className="px-6 py-4 text-brand-600 tabular-nums">{backup.created_at}</td>
                  <td className="px-6 py-4">
                    <span className="text-brand-700 font-bold text-xs flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-brand-500"></span> {backup.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => { if (window.confirm("Delete this backup?")) deleteBackup(backup.backup_id); }}
                      className="text-brand-700 hover:text-brand-900 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {backups.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-brand-400 font-medium">
                    No backups recorded yet.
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