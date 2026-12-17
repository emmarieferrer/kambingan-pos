import { useData } from "../context/DataContext";
import { Save, Trash2, Download, UploadCloud } from "lucide-react"; 
import { useState, useRef } from "react";
import ConfirmModal from "../components/confirmModal";
import AlertModal from "../components/alertModal";

export default function Backups() {
  const { backups, addBackup, deleteBackup } = useData();
  
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [targetBackup, setTargetBackup] = useState(null);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: "", message: "", type: "success" });

  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef(null);

  const handleBackup = async () => {
    const result = await addBackup();
    if (result?.error) {
      setAlertConfig({ isOpen: true, title: "Backup Failed", message: result.error, type: "error" });
    } else {
      setAlertConfig({ isOpen: true, title: "Saved Successfully", message: `Backup created: ${result.backup_filename}`, type: "success" });
    }
  };

  const handleDownload = (backup) => {
    const link = document.createElement('a');
    link.href = `http://localhost:5000/api/backups/download/${backup.backup_id}`;
    link.setAttribute('download', backup.backup_filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!window.confirm("⚠️ WARNING: Importing a backup will OVERWRITE all current data (sales, users, inventory). Are you sure you want to proceed?")) {
      event.target.value = null; 
      return;
    }

    setIsImporting(true);
    const formData = new FormData();
    formData.append('backupFile', file);

    try {
      const res = await fetch("http://localhost:5000/api/backups/import", {
        method: "POST",
        body: formData
      });
      
      const data = await res.json();

      if (res.ok) {
        setAlertConfig({ isOpen: true, title: "Import Successful", message: "Database restored successfully! The page will now reload.", type: "success" });
        setTimeout(() => window.location.reload(), 2000);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setAlertConfig({ isOpen: true, title: "Import Failed", message: err.message, type: "error" });
    } finally {
      setIsImporting(false);
      event.target.value = null;
    }
  };

  const confirmDelete = (backup) => {
    setTargetBackup(backup);
    setIsConfirmOpen(true);
  };

  // 👇 ASYNC executeDelete — await delete + show success/error 👇
  const executeDelete = async () => {
    if (!targetBackup) return;
    const name = targetBackup.backup_filename;
    const id = targetBackup.backup_id;

    setIsConfirmOpen(false);
    setTargetBackup(null);

    const result = await deleteBackup(id);
    if (result?.success) {
      setAlertConfig({ isOpen: true, title: "Deleted Successfully", message: `"${name}" has been deleted.`, type: "success" });
    } else {
      setAlertConfig({ isOpen: true, title: "Delete Failed", message: result?.error || "Failed to delete backup.", type: "error" });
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
          
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <input 
              type="file" 
              accept=".sql" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
            />
            <button 
              onClick={handleImportClick} 
              disabled={isImporting}
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <UploadCloud size={18} /> {isImporting ? "Importing..." : "Import SQL File"}
            </button>
            <button onClick={handleBackup} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
              <Save size={18} /> Backup Now
            </button>
          </div>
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
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleDownload(backup)}
                      className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-800 rounded-lg transition-colors border border-blue-100 inline-flex items-center justify-center"
                      title="Download Backup File"
                    >
                      <Download size={16} />
                    </button>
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