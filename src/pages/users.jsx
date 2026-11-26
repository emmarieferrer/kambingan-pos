import { useState } from "react";
import { useData } from "../context/DataContext";
import { Plus, Trash2 } from "lucide-react";

export default function Users() {
  const { users, addUser, deleteUser } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ full_name: "", username: "", role: "Cashier" });

  const handleSubmit = (e) => {
    e.preventDefault();
    addUser(formData);
    setIsModalOpen(false);
    setFormData({ full_name: "", username: "", role: "Cashier" });
  };

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">User Management</h3>
            <p className="text-sm text-brand-500">Manage system access and roles</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary">
            <Plus size={18} /> Add User
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm">
            {/* DARK GREEN HEADER */}
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Full Name</th>
                <th className="px-6 py-4">Username</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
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
                    <span className="text-brand-700 font-bold text-xs flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-brand-500"></span> Active
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => { if(window.confirm("Delete this user?")) deleteUser(user.user_id) }} className="text-brand-700 hover:text-brand-900 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors">
                      <Trash2 size={14} /> Delete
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in">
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
    </div>
  );
}