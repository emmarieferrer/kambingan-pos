import { useState, useEffect } from "react";
import { useData } from "../context/DataContext";
import { Plus, Edit2, Trash2, BookOpen, X } from "lucide-react";
import ConfirmModal from "../components/confirmModal";

export default function Inventory() {
  const { 
    inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem,
    menuItems, getRecipe, addRecipeItem, deleteRecipeItem
  } = useData();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    item_name: "", quantity_on_hand: "", reorder_level: "", unit_of_measure: "kg", unit_cost: "",
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteTargetName, setDeleteTargetName] = useState("");

  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [newIngredientId, setNewIngredientId] = useState("");
  const [newQtyUsed, setNewQtyUsed] = useState("");

  // Recipe Confirm Delete
  const [isConfirmRecipeOpen, setIsConfirmRecipeOpen] = useState(false);
  const [targetRecipe, setTargetRecipe] = useState(null);

  const foodMenuItems = menuItems.filter(item => item.category !== "Beverages");

  useEffect(() => {
    if (selectedMenu) {
      getRecipe(selectedMenu).then(data => setRecipes(data || []));
    } else {
      setRecipes([]);
    }
  }, [selectedMenu, getRecipe]);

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

    if (editingId) updateInventoryItem(editingId, data);
    else addInventoryItem(data);
    
    setIsModalOpen(false);
  };

  const confirmDelete = (id, name) => {
    setDeleteTargetId(id);
    setDeleteTargetName(name);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = () => {
    if (deleteTargetId) {
      deleteInventoryItem(deleteTargetId);
      setIsDeleteModalOpen(false);
      setDeleteTargetId(null);
      setDeleteTargetName("");
    }
  };

  const handleAddIngredient = async (e) => {
    e.preventDefault();
    if (!selectedMenu || !newIngredientId || !newQtyUsed) return;
    
    const success = await addRecipeItem(selectedMenu, newIngredientId, parseFloat(newQtyUsed));
    if (success) {
      const updated = await getRecipe(selectedMenu);
      setRecipes(updated || []);
      setNewIngredientId("");
      setNewQtyUsed("");
    }
  };

  // --- RECIPE CONFIRM DELETE ---
  const confirmDeleteIngredient = (menuId, inventoryId) => {
    setTargetRecipe({ menuId, inventoryId });
    setIsConfirmRecipeOpen(true);
  };

  const executeDeleteIngredient = async () => {
    if (targetRecipe) {
      const success = await deleteRecipeItem(`${targetRecipe.menuId}-${targetRecipe.inventoryId}`);
      if (success) {
        const updated = await getRecipe(selectedMenu);
        setRecipes(updated || []);
      }
      setIsConfirmRecipeOpen(false);
      setTargetRecipe(null);
    }
  };

  return (
    <div className="fade-in relative">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Inventory Items</h3>
            <p className="text-sm text-brand-500">Manage your ingredients and stocks</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button onClick={() => setIsRecipeModalOpen(true)} className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2">
              <BookOpen size={18} /> Manage Recipes
            </button>
            <button onClick={handleOpenCreate} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
              <Plus size={18} /> Add New Item
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap">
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
                const qty = Number(item.quantity_on_hand) || 0;
                const reorder = Number(item.reorder_level) || 0;
                const cost = Number(item.unit_cost) || 0;
                const isLow = qty <= reorder;

                return (
                  <tr key={item.inventory_item_id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand-900">{item.item_name}</td>
                    <td className="px-6 py-4 font-semibold tabular-nums text-brand-800">{qty} {item.unit_of_measure}</td>
                    <td className="px-6 py-4 text-brand-600 tabular-nums">{reorder} {item.unit_of_measure}</td>
                    <td className="px-6 py-4 font-semibold text-brand-800 tabular-nums">₱{cost.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {isLow ? (
                        <span className="bg-brand-900 text-white px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide">Low Stock</span>
                      ) : (
                        <span className="bg-brand-100 text-brand-800 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide">OK</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(item)} className="p-2 bg-brand-50 text-brand-600 hover:bg-brand-100 rounded-lg border border-brand-100" title="Edit Item">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => confirmDelete(item.inventory_item_id, item.item_name)} className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg border border-red-100" title="Delete Item">
                          <Trash2 size={16} />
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 fade-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-brand-900 mb-4">{editingId ? "Edit Inventory Item" : "Add New Item"}</h3>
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

      {isRecipeModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 fade-in flex flex-col max-h-[90vh]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-brand-50 pb-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 shrink-0">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-brand-900">Manage Recipes</h3>
                </div>
              </div>
              <div className="w-full sm:w-64">
                <select className="input-field py-2 text-sm bg-white" value={selectedMenu} onChange={(e) => setSelectedMenu(e.target.value)}>
                  <option value="">-- Choose a Menu Item --</option>
                  {foodMenuItems.map(m => (
                    <option key={m.menu_item_id} value={m.menu_item_id}>{m.item_name}</option>
                  ))}
                </select>
              </div>
              <button onClick={() => setIsRecipeModalOpen(false)} className="text-brand-400 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 p-1.5 rounded-lg shrink-0 self-end sm:self-auto">
                <X size={20} strokeWidth={2.5} />
              </button>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              {selectedMenu ? (
                <>
                  <div className="overflow-y-auto border border-brand-100 rounded-xl mb-4 flex-1 max-h-[40vh]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-brand-50 text-brand-800 uppercase text-xs font-bold sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-3">Ingredient</th>
                          <th className="px-4 py-3">Qty Used</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-50 bg-white">
                        {recipes.map(r => (
                          <tr key={`${r.menu_item_id}-${r.inventory_item_id}`} className="hover:bg-brand-50/50">
                            <td className="px-4 py-3 font-semibold text-brand-900">{r.item_name}</td>
                            <td className="px-4 py-3 text-brand-600">{r.qty_used} {r.unit_of_measure}</td>
                            <td className="px-4 py-3 text-right">
                              <button onClick={() => confirmDeleteIngredient(r.menu_item_id, r.inventory_item_id)} className="text-red-400 hover:text-red-600 p-1.5 bg-red-50 rounded-md">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {recipes.length === 0 && (
                          <tr><td colSpan="3" className="text-center py-6 text-brand-400">No ingredients yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <form onSubmit={handleAddIngredient} className="bg-brand-50 p-4 rounded-xl border border-brand-100 flex flex-col sm:flex-row items-end gap-3 flex-shrink-0">
                    <div className="flex-1 w-full">
                      <label className="block text-xs font-bold text-brand-800 mb-1">Ingredient</label>
                      <select required className="input-field py-2 text-sm bg-white" value={newIngredientId} onChange={(e) => setNewIngredientId(e.target.value)}>
                        <option value="">Select ingredient</option>
                        {inventory.map(i => (
                          <option key={i.inventory_item_id} value={i.inventory_item_id}>{i.item_name} ({i.unit_of_measure})</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-full sm:w-32">
                      <label className="block text-xs font-bold text-brand-800 mb-1">Qty Used</label>
                      <input required type="number" step="0.01" className="input-field py-2 text-sm bg-white" value={newQtyUsed} onChange={(e) => setNewQtyUsed(e.target.value)} placeholder="0.00" />
                    </div>
                    <button type="submit" className="btn-primary py-2 px-4 h-[38px] w-full sm:w-auto text-sm mt-2 sm:mt-0">
                      <Plus size={16} /> Add
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center border-2 border-dashed border-brand-100 rounded-xl p-8 text-center text-brand-400">
                  <p>Please select a Menu Item above to manage its recipe.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        title="Delete Item"
        message={`Are you sure you want to delete "${deleteTargetName}"? This action cannot be undone.`}
        onConfirm={executeDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />

      <ConfirmModal 
        isOpen={isConfirmRecipeOpen}
        title="Remove Ingredient"
        message="Are you sure you want to remove this ingredient from the recipe?"
        onConfirm={executeDeleteIngredient}
        onCancel={() => setIsConfirmRecipeOpen(false)}
        confirmText="Remove"
      />
    </div>
  );
}