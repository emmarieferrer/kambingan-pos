import { useState, useMemo } from "react";
import { Plus, Edit2, Trash2, Search, UploadCloud } from "lucide-react";
import { useData } from "../context/DataContext";
import ConfirmModal from "../components/confirmModal";
import AlertModal from "../components/alertModal";

export default function MenuManagement() {
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useData();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [alert, setAlert] = useState({ isOpen: false, title: "", message: "", type: "success" });

  const [form, setForm] = useState({
    item_name: "",
    category: "",
    unit_price: "",
    unit_cost: "",
    image_url: "",
  });

  const filtered = useMemo(() => {
    const categoryOrder = [
      "Goat Dishes",
      "Pork Dishes",
      "Chicken Dishes",
      "Noodles & Soups",
      "Rice",
      "Beverages",
    ];

    const getCatRank = (cat) => {
      const idx = categoryOrder.indexOf(cat);
      return idx === -1 ? 999 : idx;
    };

    const q = search.toLowerCase().trim();

    return [...(menuItems || [])]
      .filter((item) => {
        if (!q) return true;
        return (
          (item.item_name || "").toLowerCase().includes(q) ||
          (item.category || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const catA = (a.category || "Uncategorized").trim();
        const catB = (b.category || "Uncategorized").trim();
        const rankDiff = getCatRank(catA) - getCatRank(catB);
        if (rankDiff !== 0) return rankDiff;
        if (catA !== catB) return catA.localeCompare(catB);
        return (a.item_name || "").localeCompare(b.item_name || "");
      });
  }, [menuItems, search]);

  const clearAllValidity = () => {
    ["menu-item-name", "menu-category", "menu-unit-price", "menu-unit-cost", "menu-image-upload"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.setCustomValidity("");
    });
  };

  const openAdd = () => {
    setEditingItem(null);
    clearAllValidity();
    setForm({ item_name: "", category: "", unit_price: "", unit_cost: "", image_url: "" });
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    clearAllValidity();
    setForm({
      item_name: item.item_name || "",
      category: item.category || "",
      unit_price: item.unit_price ?? "",
      unit_cost: item.unit_cost ?? "",
      image_url: item.image_url || "",
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, image_url: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();

    clearAllValidity();

    const name = (form.item_name || "").trim();
    const price = Number(form.unit_price);
    const cost = Number(form.unit_cost);

    const duplicate = menuItems.some(
      (m) =>
        (m.item_name || "").trim().toLowerCase() === name.toLowerCase() &&
        m.menu_item_id !== editingItem?.menu_item_id
    );
    if (duplicate) {
      const el = document.getElementById("menu-item-name");
      el?.setCustomValidity("This item already exists.");
      el?.reportValidity();
      return;
    }

    if (!name) {
      const el = document.getElementById("menu-item-name");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (!form.category || form.category.trim() === "") {
      const el = document.getElementById("menu-category");
      el?.setCustomValidity("Please select a category.");
      el?.reportValidity();
      return;
    }
    if (form.unit_price === "" || form.unit_price === null || isNaN(price)) {
      const el = document.getElementById("menu-unit-price");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (price < 0) {
      const el = document.getElementById("menu-unit-price");
      el?.setCustomValidity("Unit Price cannot be negative.");
      el?.reportValidity();
      return;
    }
    if (form.unit_cost === "" || form.unit_cost === null || isNaN(cost)) {
      const el = document.getElementById("menu-unit-cost");
      el?.setCustomValidity("Please fill out this field.");
      el?.reportValidity();
      return;
    }
    if (cost < 0) {
      const el = document.getElementById("menu-unit-cost");
      el?.setCustomValidity("Unit Cost cannot be negative.");
      el?.reportValidity();
      return;
    }
    if (cost > price) {
      const el = document.getElementById("menu-unit-cost");
      el?.setCustomValidity("Unit Cost cannot be higher than Unit Price.");
      el?.reportValidity();
      return;
    }
    if (!form.image_url) {
      const el = document.getElementById("menu-image-upload");
      el?.setCustomValidity("Please upload an item image.");
      el?.reportValidity();
      return;
    }

    const payload = {
      item_name: name,
      category: form.category.trim(),
      unit_price: price,
      unit_cost: cost,
      image_url: form.image_url,
    };
    try {
      if (editingItem) {
        await updateMenuItem(editingItem.menu_item_id, payload);
        setAlert({ isOpen: true, title: "Updated Successfully", message: "Menu item has been updated.", type: "success" });
      } else {
        await addMenuItem(payload);
        setAlert({ isOpen: true, title: "Saved Successfully", message: "Menu item has been added.", type: "success" });
      }
      setIsModalOpen(false);
    } catch (err) {
      setAlert({ isOpen: true, title: "Error", message: err.message || "Something went wrong.", type: "error" });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMenuItem(deleteTarget.menu_item_id);
      setDeleteTarget(null);
      setAlert({ isOpen: true, title: "Deleted Successfully", message: "Menu item has been deleted.", type: "success" });
    } catch (err) {
      setAlert({ isOpen: true, title: "Error", message: err.message || "Delete failed.", type: "error" });
    }
  };

  const handleInvalid = (msg) => (e) => {
    e.target.setCustomValidity("");
    if (e.target.validity.valueMissing) {
      e.target.setCustomValidity("Please fill out this field.");
    } else {
      e.target.setCustomValidity(msg);
    }
  };

  return (
    <div className="fade-in relative">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Menu Items</h3>
            <p className="text-sm text-brand-500">Manage your menu and prices</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-400" />
              <input
                type="text"
                placeholder="Search by name or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-11 pr-4"
              />
            </div>
            <button
              onClick={openAdd}
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <Plus size={18} /> Add New Item
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto w-full rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Unit Price</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-brand-400">
                    No menu items found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.menu_item_id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand-900">{item.item_name}</td>
                    <td className="px-6 py-4 text-brand-600">
                      {item.category ? (
                        <span className="bg-brand-100 text-brand-800 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide">
                          {item.category}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-brand-800 tabular-nums">
                      ₱{Number(item.unit_price ?? 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="p-2 bg-brand-50 text-brand-600 hover:bg-brand-100 rounded-lg border border-brand-100"
                          title="Edit Item"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg border border-red-100"
                          title="Delete Item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header — fixed */}
            <div className="px-6 pt-6 pb-2 shrink-0">
              <h3 className="text-xl font-bold text-brand-900">
                {editingItem ? "Edit Menu Item" : "Add Menu Item"}
              </h3>
            </div>

            {/* Scrollable body */}
            <form onSubmit={handleSave} noValidate className="flex flex-col min-h-0 flex-1">
              <div className="px-6 space-y-4 overflow-y-auto flex-1 min-h-0 pb-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Item Name</label>
                  <input
                    id="menu-item-name"
                    type="text"
                    value={form.item_name}
                    onChange={(e) => setForm({ ...form, item_name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Category</label>
                  <select
                    id="menu-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select category</option>
                    <option value="Goat Dishes">Goat Dishes</option>
                    <option value="Pork Dishes">Pork Dishes</option>
                    <option value="Chicken Dishes">Chicken Dishes</option>
                    <option value="Rice">Rice</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Noodles & Soups">Noodles & Soups</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Unit Price (₱)</label>
                  <input
                    id="menu-unit-price"
                    type="number"
                    step="0.01"
                    value={form.unit_price}
                    onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Unit Cost (₱)</label>
                  <input
                    id="menu-unit-cost"
                    type="number"
                    step="0.01"
                    value={form.unit_cost}
                    onChange={(e) => setForm({ ...form, unit_cost: e.target.value })}
                    className="input-field"
                  />
                </div>

                {/* IMAGE UPLOAD */}
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Item Image</label>
                  <div
                    className="border-2 border-dashed border-brand-300 rounded-xl p-6 flex flex-col items-center justify-center text-brand-500 bg-brand-50/50 hover:bg-brand-50 transition-colors cursor-pointer relative overflow-hidden h-40"
                    onClick={() => document.getElementById("menu-image-upload").click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      handleImageUpload(file);
                    }}
                  >
                    {form.image_url ? (
                      <>
                        <img
                          src={form.image_url}
                          alt="Preview"
                          className="w-full h-full object-cover absolute inset-0"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity text-white text-sm font-bold">
                          Click to change image
                        </div>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={32} className="mb-2 text-brand-400" />
                        <p className="text-sm font-medium text-center">Click to upload or drag & drop</p>
                        <p className="text-xs text-brand-400 mt-1">PNG, JPG up to 2MB</p>
                      </>
                    )}
                  </div>
                  <input
                    id="menu-image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files[0])}
                  />
                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, image_url: "" })}
                      className="mt-2 text-xs font-semibold text-red-600 hover:text-red-800"
                    >
                      Remove image
                    </button>
                  )}
                </div>
              </div>

              {/* Footer — sticky */}
              <div className="px-6 py-4 border-t border-brand-100 bg-white shrink-0 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 btn-primary"
                >
                  {editingItem ? "Save Changes" : "Save Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Menu Item"
        message={`Are you sure you want to delete "${deleteTarget?.item_name}"? This action cannot be undone.`}
        confirmText="Delete"
        isDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AlertModal
        isOpen={alert.isOpen}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert({ ...alert, isOpen: false })}
      />
    </div>
  );
}