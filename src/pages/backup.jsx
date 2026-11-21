import { useData } from "../context/DataContext";

export default function Backups() {
  const { backups, addBackup, deleteBackup } = useData();

  const handleBackup = () => {
    const newBackup = addBackup();
    alert(`✅ Database backup created successfully!\nFile: ${newBackup.backup_filename}`);
  };

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Database Backups</h3>
            <p className="text-sm text-gray-500">Secure your sales and inventory data</p>
          </div>
          <button onClick={handleBackup} className="btn-primary flex items-center gap-2">
            💾 Backup Now
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Filename</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Date Created</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right rounded-tr-lg">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {backups.map((backup) => (
                <tr key={backup.backup_id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-mono text-xs font-bold text-gray-700">{backup.backup_filename}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${backup.backup_type === 'Auto' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                      {backup.backup_type}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-500">{backup.file_size}</td>
                  <td className="px-4 py-4 text-gray-500">{backup.created_at}</td>
                  <td className="px-4 py-4">
                    <span className="text-green-600 font-bold text-xs flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span> {backup.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button onClick={() => { if(window.confirm("Delete this backup?")) deleteBackup(backup.backup_id) }} className="text-red-500 hover:text-red-700 font-bold text-xs uppercase">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}