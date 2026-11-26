import { useState } from "react";
import { useData } from "../context/DataContext";
import { Plus, Edit2, Trash2 } from "lucide-react";

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useData();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    item_name: "",
    quantity_on_hand: "",
    reorder_level: "",
    unit_of_measure: "kg",
    unit_cost: "",
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({ item_name: "", quantity_on_hand: "", reorder_level: "", unit_of_measure: "kg", unit_cost: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.inventory_item_id);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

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
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Inventory Items</h3>
            <p className="text-sm text-brand-500">Manage your ingredients and stocks</p>
          </div>
          <button onClick={handleOpenCreate} className="btn-primary">
            <Plus size={18} /> Add New Item
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">On Hand</th>
                <th className="px-6 py-4">Reorder Level</th>
                <th className="px-6 py-4">Unit Cost</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {inventory.map((item) => {
                // 👇 I-CONVERT SA NUMBER PARA HINDI MAG-CRASH
                const qty = Number(item.quantity_on_hand) || 0;
                const reorder = Number(item.reorder_level) || 0;
                const cost = Number(item.unit_cost) || 0;
                const isLow = qty <= reorder;

                return (
                  <tr key={item.inventory_item_id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand-900">{item.item_name}</td>
                    <td className="px-6 py-4 font-semibold tabular-nums text-brand-800">{qty} {item.unit_of_measure}</td>
                    <td className="px-6 py-4 text-brand-600 tabular-nums">{reorder} {item.unit_of_measure}</td>
                    {/* 👇 ITO YUNG NA-FIX */}
                    <td className="px-6 py-4 font-semibold text-brand-800 tabular-nums">₱{cost.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {isLow ? (
                        <span className="bg-brand-900 text-white px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide">Low Stock</span>
                      ) : (
                        <span className="bg-brand-100 text-brand-800 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide">OK</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-4">
                        <button 
                          onClick={() => handleOpenEdit(item)} 
                          className="text-brand-600 hover:text-brand-800 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Edit2 size={14} /> Edit
                        </button>

                        <button 
                          onClick={() => { if(window.confirm("Delete this item?")) deleteInventoryItem(item.inventory_item_id) }} 
                          className="text-brand-900 bg-brand-50 hover:bg-brand-200 border border-brand-100 px-2.5 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-all"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 fade-in">
            <h3 className="text-xl font-bold text-brand-900 mb-4">
              {editingId ? "Edit Inventory Item" : "Add New Item"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Item Name</label>
                <input required type="text" className="input-field" value={formData.item_name} onChange={(e) => setFormData({...formData, item_name: e.target.value})} placeholder="e.g. Goat Meat" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Quantity</label>
                  <input required type="number" step="0.1" className="input-field" value={formData.quantity_on_hand} onChange={(e) => setFormData({...formData, quantity_on_hand: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Unit (kg, pcs)</label>
                  <input required type="text" className="input-field" value={formData.unit_of_measure} onChange={(e) => setFormData({...formData, unit_of_measure: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Reorder Level</label>
                  <input required type="number" step="0.1" className="input-field" value={formData.reorder_level} onChange={(e) => setFormData({...formData, reorder_level: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Unit Cost (₱)</label>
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