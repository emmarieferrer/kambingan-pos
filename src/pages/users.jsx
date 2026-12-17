import { useState } from "react";
import { useData } from "../context/DataContext";
import { Plus, Trash2, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import ConfirmModal from "../components/confirmModal";
import AlertModal from "../components/alertModal";

export default function Users() {
  const { users, addUser, deleteUser } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ full_name: "", username: "", role: "Cashier", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [targetUser, setTargetUser] = useState(null);

  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: "", message: "", type: "success" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await addUser(formData);
    setIsModalOpen(false);
    setFormData({ full_name: "", username: "", role: "Cashier", password: "" });
    setShowPassword(false);

    if (result?.success) {
      setAlertConfig({ isOpen: true, title: "Saved Successfully", message: `User "${formData.username}" has been added.`, type: "success" });
    } else {
      setAlertConfig({ isOpen: true, title: "Error", message: result?.error || "Failed to add user.", type: "error" });
    }
  };

  const confirmDeleteUser = (user) => {
    setTargetUser(user);
    setIsConfirmOpen(true);
  };

  // 👇 ASYNC executeDelete — await delete + show success/error 👇
  const executeDelete = async () => {
    if (!targetUser) return;
    const name = targetUser.full_name;
    const id = targetUser.user_id;

    setIsConfirmOpen(false);
    setTargetUser(null);

    const result = await deleteUser(id);
    if (result?.success) {
      setAlertConfig({ isOpen: true, title: "Deleted Successfully", message: `"${name}" has been deleted.`, type: "success" });
    } else {
      setAlertConfig({ isOpen: true, title: "Delete Failed", message: result?.error || "Failed to delete user.", type: "error" });
    }
  };

  return (
    <div className="fade-in relative">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">User Management</h3>
            <p className="text-sm text-brand-500">Manage system access and roles</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
            <Plus size={18} /> Add User
          </button>
        </div>

        <div className="overflow-x-auto w-full rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap min-w-[600px]">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Full Name</th>
                <th className="px-6 py-4">Username</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="pl-6 pr-10 py-4 text-center w-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {users.map((user) => (
                <tr key={user.user_id} className="hover:bg-brand-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-brand-900">{user.full_name}</td>
                  <td className="px-6 py-4 text-brand-600">{user.username}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${user.role === 'Owner' ? 'bg-brand-100 text-brand-800' : 'bg-brand-50 text-brand-700'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {user.active ? (
                      <span className="text-brand-700 font-bold text-[11px] flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-brand-500" /> Active
                      </span>
                    ) : (
                      <span className="text-gray-400 font-bold text-[11px] flex items-center gap-1.5">
                        <XCircle size={14} className="text-gray-400" /> Inactive
                      </span>
                    )}
                  </td>
                  <td className="pl-6 pr-10 py-4 text-center">
                    <button 
                      onClick={() => confirmDeleteUser(user)} 
                      className="inline-flex items-center justify-center p-2 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 rounded-lg transition-colors border border-red-100"
                      title="Remove User"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-brand-900 mb-4">Add New User</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Full Name</label>
                <input required type="text" className="input-field" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} placeholder="e.g. Juan Dela Cruz" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Username</label>
                <input required type="text" className="input-field" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} placeholder="e.g. juandc" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Password</label>
                <div className="relative">
                  <input 
                    required 
                    type={showPassword ? "text" : "password"} 
                    className="input-field pr-10" 
                    value={formData.password} 
                    onChange={(e) => setFormData({...formData, password: e.target.value})} 
                    placeholder="Enter password" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-700 p-1"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Role</label>
                <select className="input-field" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                  <option value="Cashier">Cashier</option>
                  <option value="Owner">Owner</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-1/2 btn-secondary">Cancel</button>
                <button type="submit" className="w-1/2 btn-primary">Save User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="Delete User"
        message={`Are you sure you want to delete "${targetUser?.full_name}"? This action cannot be undone.`}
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