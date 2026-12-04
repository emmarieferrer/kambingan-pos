import { useData } from "../context/DataContext";
import { Save, Trash2 } from "lucide-react";
import { useState } from "react";
import ConfirmModal from "../components/confirmModal";
import AlertModal from "../components/alertModal";

export default function Backups() {
  const { backups, addBackup, deleteBackup } = useData();
  
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [targetBackup, setTargetBackup] = useState(null);
  
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: "", message: "", type: "success" });

  const handleBackup = async () => {
    const result = await addBackup();
    if (result?.error) {
      setAlertConfig({ isOpen: true, title: "Backup Failed", message: result.error, type: "error" });
    } else {
      setAlertConfig({ isOpen: true, title: "Backup Successful", message: `File: ${result.backup_filename}`, type: "success" });
    }
  };

  const confirmDelete = (backup) => {
    setTargetBackup(backup);
    setIsConfirmOpen(true);
  };

  const executeDelete = () => {
    if (targetBackup) {
      deleteBackup(targetBackup.backup_id);
      setIsConfirmOpen(false);
      setTargetBackup(null);
    }
  };

  return (
    <div className="fade-in relative">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Database Backups</h3>
            <p className="text-sm text-brand-500">Secure your sales and inventory data</p>
          </div>
          <button onClick={handleBackup} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
            <Save size={18} /> Backup Now
          </button>
        </div>

        <div className="overflow-x-auto w-full rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap min-w-[700px]">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Filename</th>
                <th className="px-6 py-4 text-center">Type</th>
                <th className="px-6 py-4">Size</th>
                <th className="px-6 py-4">Date Created</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {backups.map((backup) => (
                <tr key={backup.backup_id} className="hover:bg-brand-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-brand-900">{backup.backup_filename}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${backup.backup_type === 'Auto' ? 'bg-brand-100 text-brand-800' : 'bg-brand-50 text-brand-700'}`}>
                      {backup.backup_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-brand-600 tabular-nums">{backup.file_size}</td>
                  <td className="px-6 py-4 text-brand-600 tabular-nums">{backup.created_at}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => confirmDelete(backup)}
                      className="p-2 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 rounded-lg transition-colors border border-red-100 inline-flex items-center justify-center"
                      title="Delete Backup"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {backups.length === 0 && (
                <tr><td colSpan="5" className="text-center py-8 text-brand-400 font-medium">No backups recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="Delete Backup"
        message={`Are you sure you want to delete "${targetBackup?.backup_filename}"?`}
        onConfirm={executeDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />

      <AlertModal
        isOpen={alertConfig.isOpen}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })}
      />
    </div>
  );
}