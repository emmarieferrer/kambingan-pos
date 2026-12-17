import { useState, useEffect, useMemo } from "react";
import { useData } from "../context/DataContext";
import { Plus, Edit2, Trash2, BookOpen, X, Check } from "lucide-react";
import ConfirmModal from "../components/confirmModal";
import AlertModal from "../components/alertModal";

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

  const [editingRecipe, setEditingRecipe] = useState(null);
  const [editQtyUsed, setEditQtyUsed] = useState("");

  const [isConfirmRecipeOpen, setIsConfirmRecipeOpen] = useState(false);
  const [targetRecipe, setTargetRecipe] = useState(null);

  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: "", message: "", type: "success" });

  const foodMenuItems = useMemo(() => {
    return (menuItems || [])
      .filter((item) => item.category !== "Beverages")
      .sort((a, b) => (a.item_name || "").localeCompare(b.item_name || ""));
  }, [menuItems]);

  const sortedInventory = useMemo(() => {
    return [...(inventory || [])].sort((a, b) =>
      (a.item_name || "").localeCompare(b.item_name || "")
    );
  }, [inventory]);

  const sortedRecipes = useMemo(() => {
    return [...(recipes || [])].sort((a, b) =>
      (a.item_name || "").localeCompare(b.item_name || "")
    );
  }, [recipes]);

  useEffect(() => {
    if (selectedMenu) {
      getRecipe(selectedMenu).then(data => setRecipes(data || []));
    } else {
      setRecipes([]);
    }
    setEditingRecipe(null);
    setEditQtyUsed("");
  }, [selectedMenu, getRecipe]);

  const showAlert = (title, message, type = "success") => {
    setAlertConfig({ isOpen: true, title, message, type });
  };

  const clearAllValidity = () => {
    ["inv-item-name", "inv-quantity", "inv-unit", "inv-reorder", "inv-unit-cost", "recipe-ingredient", "recipe-qty"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.setCustomValidity("");
    });
  };

  const handleOpenCreate = () => {
    clearAllValidity();
    setEditingId(null);
    setFormData({ item_name: "", quantity_on_hand: "", reorder_level: "", unit_of_measure: "kg", unit_cost: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    clearAllValidity();
    setEditingId(item.inventory_item_id);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    clearAllValidity();

    const name = (formData.item_name || "").trim();
    const qty = Number(formData.quantity_on_hand);
    const reorder = Number(formData.reorder_level);
    const cost = Number(formData.unit_cost);

    if (!name) {
      const el = document.getElementById("inv-item-name");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }

    const duplicate = inventory.some(
      (inv) =>
        (inv.item_name || "").trim().toLowerCase() === name.toLowerCase() &&
        inv.inventory_item_id !== editingId
    );
    if (duplicate) {
      const el = document.getElementById("inv-item-name");
      el?.setCustomValidity("This item already exists.");
      el?.reportValidity();
      return;
    }

    if (formData.quantity_on_hand === "" || isNaN(qty)) {
      const el = document.getElementById("inv-quantity");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (qty < 0) {
      const el = document.getElementById("inv-quantity");
      el?.setCustomValidity("Quantity cannot be negative.");
      el?.reportValidity();
      return;
    }
    if (!formData.unit_of_measure || formData.unit_of_measure.trim() === "") {
      const el = document.getElementById("inv-unit");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (formData.reorder_level === "" || isNaN(reorder)) {
      const el = document.getElementById("inv-reorder");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (reorder < 0) {
      const el = document.getElementById("inv-reorder");
      el?.setCustomValidity("Reorder Level cannot be negative.");
      el?.reportValidity();
      return;
    }
    if (formData.unit_cost === "" || isNaN(cost)) {
      const el = document.getElementById("inv-unit-cost");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (cost < 0) {
      const el = document.getElementById("inv-unit-cost");
      el?.setCustomValidity("Unit Cost cannot be negative.");
      el?.reportValidity();
      return;
    }

    const data = {
      ...formData,
      item_name: name,
      quantity_on_hand: qty,
      reorder_level: reorder,
      unit_cost: cost,
    };

    if (editingId) {
      await updateInventoryItem(editingId, data);
      showAlert("Updated Successfully", `"${name}" has been updated.`, "success");
    } else {
      await addInventoryItem(data);
      showAlert("Saved Successfully", `"${name}" has been added to inventory.`, "success");
    }
    
    setIsModalOpen(false);
  };

  const confirmDelete = (id, name) => {
    setDeleteTargetId(id);
    setDeleteTargetName(name);
    setIsDeleteModalOpen(true);
  };

  // 👇 ASYNC executeDelete — await ang delete bago mag-show ng success 👇
  const executeDelete = async () => {
    if (!deleteTargetId) return;

    const name = deleteTargetName;
    const id = deleteTargetId;

    setIsDeleteModalOpen(false);
    setDeleteTargetId(null);
    setDeleteTargetName("");

    const result = await deleteInventoryItem(id);
    if (result?.success) {
      showAlert("Deleted Successfully", `"${name}" has been deleted.`, "success");
    } else {
      showAlert("Delete Failed", result?.error || "Failed to delete item.", "error");
    }
  };

  const handleAddIngredient = async (e) => {
    e.preventDefault();
    if (!selectedMenu || !newIngredientId || !newQtyUsed) return;

    const duplicate = recipes.some(
      (r) => Number(r.inventory_item_id) === Number(newIngredientId)
    );
    if (duplicate) {
      const el = document.getElementById("recipe-ingredient");
      el?.setCustomValidity("This ingredient is already in the recipe.");
      el?.reportValidity();
      return;
    }
    
    const qty = parseFloat(newQtyUsed);
    if (isNaN(qty) || qty <= 0) {
      const el = document.getElementById("recipe-qty");
      el?.setCustomValidity("Qty Used cannot be negative or zero.");
      el?.reportValidity();
      return;
    }

    const success = await addRecipeItem(selectedMenu, newIngredientId, qty);
    if (success) {
      const updated = await getRecipe(selectedMenu);
      setRecipes(updated || []);
      setNewIngredientId("");
      setNewQtyUsed("");
      showAlert("Saved Successfully", "Ingredient has been added to recipe.", "success");
    }
  };

  const startEditRecipe = (r) => {
    setEditingRecipe({
      menu_item_id: r.menu_item_id,
      inventory_item_id: r.inventory_item_id,
    });
    setEditQtyUsed(r.qty_used ?? "");
  };

  const cancelEditRecipe = () => {
    setEditingRecipe(null);
    setEditQtyUsed("");
  };

  const saveEditRecipe = async (r) => {
    const qty = parseFloat(editQtyUsed);
    if (isNaN(qty) || qty <= 0) {
      const el = document.getElementById(`edit-recipe-qty-${r.inventory_item_id}`);
      el?.setCustomValidity("Qty Used cannot be negative or zero.");
      el?.reportValidity();
      return;
    }

    const delSuccess = await deleteRecipeItem(`${r.menu_item_id}-${r.inventory_item_id}`);
    if (!delSuccess) return;

    const addSuccess = await addRecipeItem(r.menu_item_id, r.inventory_item_id, qty);
    if (addSuccess) {
      const updated = await getRecipe(selectedMenu);
      setRecipes(updated || []);
      setEditingRecipe(null);
      setEditQtyUsed("");
      showAlert("Updated Successfully", "Ingredient quantity has been updated.", "success");
    }
  };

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
        showAlert("Deleted Successfully", "Ingredient has been removed from recipe.", "success");
      } else {
        showAlert("Delete Failed", "Could not remove ingredient.", "error");
      }
      setIsConfirmRecipeOpen(false);
      setTargetRecipe(null);
    }
  };

  const modalTotalCost =
    (parseFloat(formData.quantity_on_hand) || 0) *
    (parseFloat(formData.unit_cost) || 0);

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
                <th className="px-6 py-4">Total Cost</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {sortedInventory.map((item) => {
                const qty = Number(item.quantity_on_hand) || 0;
                const reorder = Number(item.reorder_level) || 0;
                const cost = Number(item.unit_cost) || 0;
                const totalCost = qty * cost;
                const isLow = qty <= reorder;

                return (
                  <tr key={item.inventory_item_id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand-900">{item.item_name}</td>
                    <td className="px-6 py-4 font-semibold tabular-nums text-brand-800">{qty} {item.unit_of_measure}</td>
                    <td className="px-6 py-4 text-brand-600 tabular-nums">{reorder} {item.unit_of_measure}</td>
                    <td className="px-6 py-4 font-semibold text-brand-800 tabular-nums">₱{cost.toFixed(2)}</td>
                    <td className="px-6 py-4 font-semibold text-brand-800 tabular-nums">₱{totalCost.toFixed(2)}</td>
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 pt-6 pb-2 shrink-0">
              <h3 className="text-xl font-bold text-brand-900">{editingId ? "Edit Inventory Item" : "Add New Item"}</h3>
            </div>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col min-h-0 flex-1">
              <div className="px-6 space-y-4 overflow-y-auto flex-1 min-h-0 pb-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Item Name</label>
                  <input
                    id="inv-item-name"
                    type="text"
                    className="input-field"
                    value={formData.item_name}
                    onChange={(e) => setFormData({...formData, item_name: e.target.value})}
                    placeholder="e.g. Goat Meat"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-brand-800 mb-1">Quantity</label>
                    <input
                      id="inv-quantity"
                      type="number"
                      step="0.1"
                      className="input-field"
                      value={formData.quantity_on_hand}
                      onChange={(e) => setFormData({...formData, quantity_on_hand: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-brand-800 mb-1">Unit (kg, pcs)</label>
                    <input
                      id="inv-unit"
                      type="text"
                      className="input-field"
                      value={formData.unit_of_measure}
                      onChange={(e) => setFormData({...formData, unit_of_measure: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-brand-800 mb-1">Reorder Level</label>
                    <input
                      id="inv-reorder"
                      type="number"
                      step="0.1"
                      className="input-field"
                      value={formData.reorder_level}
                      onChange={(e) => setFormData({...formData, reorder_level: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-brand-800 mb-1">Unit Cost (₱ per {formData.unit_of_measure || "unit"})</label>
                    <input
                      id="inv-unit-cost"
                      type="number"
                      className="input-field"
                      value={formData.unit_cost}
                      onChange={(e) => setFormData({...formData, unit_cost: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Total Cost (₱)</label>
                  <input
                    type="text"
                    readOnly
                    tabIndex={-1}
                    value={`₱${modalTotalCost.toFixed(2)}`}
                    className="input-field bg-brand-50 font-bold text-brand-900 tabular-nums cursor-not-allowed"
                  />
                  <p className="text-[11px] text-brand-500 mt-1">Quantity × Unit Cost (auto-computed)</p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-brand-100 bg-white shrink-0 flex gap-3">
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
                        {sortedRecipes.map(r => {
                          const isEditing =
                            editingRecipe &&
                            Number(editingRecipe.menu_item_id) === Number(r.menu_item_id) &&
                            Number(editingRecipe.inventory_item_id) === Number(r.inventory_item_id);

                          return (
                            <tr key={`${r.menu_item_id}-${r.inventory_item_id}`} className="hover:bg-brand-50/50">
                              <td className="px-4 py-3 font-semibold text-brand-900">{r.item_name}</td>
                              <td className="px-4 py-3 text-brand-600">
                                {isEditing ? (
                                  <input
                                    id={`edit-recipe-qty-${r.inventory_item_id}`}
                                    type="number"
                                    step="0.01"
                                    className="input-field py-1 px-2 text-sm w-28"
                                    value={editQtyUsed}
                                    onChange={(e) => setEditQtyUsed(e.target.value)}
                                  />
                                ) : (
                                  <span>{r.qty_used} {r.unit_of_measure}</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-1.5">
                                  {isEditing ? (
                                    <>
                                      <button
                                        onClick={() => saveEditRecipe(r)}
                                        className="p-1.5 bg-brand-600 text-white hover:bg-brand-700 rounded-md"
                                        title="Save"
                                      >
                                        <Check size={16} />
                                      </button>
                                      <button
                                        onClick={cancelEditRecipe}
                                        className="p-1.5 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-md"
                                        title="Cancel"
                                      >
                                        <X size={16} />
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        onClick={() => startEditRecipe(r)}
                                        className="p-1.5 bg-brand-50 text-brand-600 hover:bg-brand-100 rounded-md"
                                        title="Edit Qty"
                                      >
                                        <Edit2 size={16} />
                                      </button>
                                      <button
                                        onClick={() => confirmDeleteIngredient(r.menu_item_id, r.inventory_item_id)}
                                        className="text-red-400 hover:text-red-600 p-1.5 bg-red-50 rounded-md"
                                        title="Remove"
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {sortedRecipes.length === 0 && (
                          <tr><td colSpan="3" className="text-center py-6 text-brand-400">No ingredients yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <form onSubmit={handleAddIngredient} noValidate className="bg-brand-50 p-4 rounded-xl border border-brand-100 flex flex-col sm:flex-row items-end gap-3 flex-shrink-0">
                    <div className="flex-1 w-full">
                      <label className="block text-xs font-bold text-brand-800 mb-1">Ingredient</label>
                      <select
                        id="recipe-ingredient"
                        className="input-field py-2 text-sm bg-white"
                        value={newIngredientId}
                        onChange={(e) => setNewIngredientId(e.target.value)}
                      >
                        <option value="">Select ingredient</option>
                        {sortedInventory.map(i => (
                          <option key={i.inventory_item_id} value={i.inventory_item_id}>{i.item_name} ({i.unit_of_measure})</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-full sm:w-32">
                      <label className="block text-xs font-bold text-brand-800 mb-1">Qty Used</label>
                      <input
                        id="recipe-qty"
                        type="number"
                        step="0.01"
                        className="input-field py-2 text-sm bg-white"
                        value={newQtyUsed}
                        onChange={(e) => setNewQtyUsed(e.target.value)}
                        placeholder="0.00"
                      />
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