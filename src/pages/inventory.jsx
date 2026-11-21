import { useState } from "react";
import { useData } from "../context/DataContext";

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useData();
  
  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    item_name: "",
    quantity_on_hand: "",
    reorder_level: "",
    unit_of_measure: "kg",
    unit_cost: "",
  });

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({ item_name: "", quantity_on_hand: "", reorder_level: "", unit_of_measure: "kg", unit_cost: "" });
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (item) => {
    setEditingId(item.inventory_item_id);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  // Submit Create or Update
  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      quantity_on_hand: parseFloat(formData.quantity_on_hand),
      reorder_level: parseFloat(formData.reorder_level),
      unit_cost: parseFloat(formData.unit_cost),
    };

    if (editingId) {
      updateInventoryItem(editingId, data);
    } else {
      addInventoryItem(data);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="fade-in relative">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Inventory Items</h3>
            <p className="text-sm text-gray-500">Manage your ingredients and stocks</p>
          </div>
          <button onClick={handleOpenCreate} className="btn-primary">
            + Add New Item
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Item Name</th>
                <th className="px-4 py-3">On Hand</th>
                <th className="px-4 py-3">Reorder Level</th>
                <th className="px-4 py-3">Unit Cost</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {inventory.map((item) => {
                const isLow = item.quantity_on_hand <= item.reorder_level;
                return (
                  <tr key={item.inventory_item_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 font-bold text-gray-800">{item.item_name}</td>
                    <td className="px-4 py-4">{item.quantity_on_hand} {item.unit_of_measure}</td>
                    <td className="px-4 py-4 text-gray-500">{item.reorder_level} {item.unit_of_measure}</td>
                    <td className="px-4 py-4">₱{item.unit_cost}</td>
                    <td className="px-4 py-4">
                      {isLow ? (
                        <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-md text-xs font-bold">Low Stock</span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-md text-xs font-bold">OK</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right space-x-2">
                      <button onClick={() => handleOpenEdit(item)} className="text-blue-500 hover:text-blue-700 font-bold text-xs uppercase">Edit</button>
                      <button onClick={() => { if(window.confirm("Delete this item?")) deleteInventoryItem(item.inventory_item_id) }} className="text-red-500 hover:text-red-700 font-bold text-xs uppercase">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 fade-in">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {editingId ? "Edit Inventory Item" : "Add New Item"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Item Name</label>
                <input required type="text" className="input-field" value={formData.item_name} onChange={(e) => setFormData({...formData, item_name: e.target.value})} placeholder="e.g. Goat Meat" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
                  <input required type="number" step="0.1" className="input-field" value={formData.quantity_on_hand} onChange={(e) => setFormData({...formData, quantity_on_hand: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Unit (kg, pcs, etc)</label>
                  <input required type="text" className="input-field" value={formData.unit_of_measure} onChange={(e) => setFormData({...formData, unit_of_measure: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Reorder Level</label>
                  <input required type="number" step="0.1" className="input-field" value={formData.reorder_level} onChange={(e) => setFormData({...formData, reorder_level: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Unit Cost (₱)</label>
                  <input required type="number" className="input-field" value={formData.unit_cost} onChange={(e) => setFormData({...formData, unit_cost: e.target.value})} />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-1/2 btn-secondary">Cancel</button>
                <button type="submit" className="w-1/2 btn-primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}