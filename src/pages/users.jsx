import { useState } from "react";
import { useData } from "../context/DataContext";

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
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">User Management</h3>
            <p className="text-sm text-gray-500">Manage system access and roles</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary">
            + Add User
          </button>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="px-4 py-3 rounded-tl-lg">Full Name</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right rounded-tr-lg">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
              <tr key={user.user_id} className="hover:bg-gray-50">
                <td className="px-4 py-4 font-bold text-gray-800">{user.full_name}</td>
                <td className="px-4 py-4 text-gray-500">{user.username}</td>
                <td className="px-4 py-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${user.role === 'Owner' ? 'bg-brand-100 text-brand-800' : 'bg-blue-100 text-blue-800'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <span className="text-green-600 font-bold text-xs flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span> Active
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <button onClick={() => { if(window.confirm("Delete this user?")) deleteUser(user.user_id) }} className="text-red-500 hover:text-red-700 font-bold text-xs uppercase">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADD USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add New User</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input required type="text" className="input-field" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} placeholder="e.g. Juan Dela Cruz" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
                <input required type="text" className="input-field" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} placeholder="e.g. juandc" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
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