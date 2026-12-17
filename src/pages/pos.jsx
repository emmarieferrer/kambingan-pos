import { useState, useEffect, useMemo } from "react";
import { useData } from "../context/DataContext";
import { 
  Banknote, X, CheckCircle2, Image as ImageIcon, Printer, 
  Settings, Plus, Trash2, Edit2, UploadCloud, Smartphone, AlertCircle
} from "lucide-react"; 
import ConfirmModal from "../components/confirmModal";

export default function POS() {
  const { 
    menuItems, inventory, addSale, 
    addMenuItem, updateMenuItem, deleteMenuItem, getRecipe 
  } = useData();
  
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isOwner = currentUser?.role === "Owner";

  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [qrData, setQrData] = useState(null);
  const [receiptData, setReceiptData] = useState(null);

  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemFormData, setItemFormData] = useState({
    item_name: "", category: "Goat Dishes", unit_price: "", unit_cost: "", image_url: ""
  });

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [targetItem, setTargetItem] = useState(null);

  const [recipesByMenu, setRecipesByMenu] = useState({});

  useEffect(() => {
    let cancelled = false;
    const loadRecipes = async () => {
      const map = {};
      await Promise.all(
        (menuItems || []).map(async (m) => {
          try {
            const r = await getRecipe(m.menu_item_id);
            map[m.menu_item_id] = Array.isArray(r) ? r : [];
          } catch {
            map[m.menu_item_id] = [];
          }
        })
      );
      if (!cancelled) setRecipesByMenu(map);
    };
    if (menuItems && menuItems.length > 0) loadRecipes();
    return () => { cancelled = true; };
  }, [menuItems, getRecipe]);

  const sortedMenuItems = useMemo(() => {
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

    return [...(menuItems || [])].sort((a, b) => {
      const catA = (a.category || "Uncategorized").trim();
      const catB = (b.category || "Uncategorized").trim();
      const rankDiff = getCatRank(catA) - getCatRank(catB);
      if (rankDiff !== 0) return rankDiff;
      if (catA !== catB) return catA.localeCompare(catB);
      return (a.item_name || "").localeCompare(b.item_name || "");
    });
  }, [menuItems]);

  const isItemUnavailable = (item) => {
    if (item.active === false || item.active === 0) return true;
    if (item.out_of_stock) return true;
    if (item.status && String(item.status).toLowerCase().includes("out")) return true;
    if (item.quantity_on_hand !== undefined && Number(item.quantity_on_hand) <= 0) return true;

    const recipe = recipesByMenu[item.menu_item_id];
    if (recipe && recipe.length > 0) {
      for (const r of recipe) {
        const inv = (inventory || []).find(
          (i) => Number(i.inventory_item_id) === Number(r.inventory_item_id)
        );
        if (!inv) return true;
        const onHand = Number(inv.quantity_on_hand || 0);
        const needed = Number(r.qty_used || 0);
        if (onHand <= 0 || onHand < needed) return true;
      }
    }

    const invMatch = (inventory || []).find(
      (i) => (i.item_name || "").toLowerCase().trim() === (item.item_name || "").toLowerCase().trim()
    );
    if (invMatch) {
      const onHand = Number(invMatch.quantity_on_hand || 0);
      if (onHand <= 0) return true;
    }

    return false;
  };

  const addToCart = (item) => {
    if (isItemUnavailable(item)) return;

    const existing = cart.find((c) => c.menu_item_id === item.menu_item_id);
    if (existing) {
      setCart(cart.map((c) => c.menu_item_id === item.menu_item_id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const updateQty = (id, delta) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.menu_item_id === id) {
          const newQty = item.qty + delta;
          return { ...item, qty: newQty > 0 ? newQty : 1 }; 
        }
        return item;
      });
    });
  };

  const removeFromCart = (id) => setCart(cart.filter((c) => c.menu_item_id !== id));
  const total = cart.reduce((sum, item) => sum + Number(item.unit_price || 0) * item.qty, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === "GCash") {
      const refNo = "KMB-" + Date.now().toString().slice(-6);
      setQrData({ refNo, amount: total });
    } else {
      completeSale("Cash", "CASH-" + Date.now().toString().slice(-6));
    }
  };

  const completeSale = (method, refNo) => {
    const receipt = {
      refNo,
      method,
      total,
      date: new Date().toLocaleString("en-PH", { 
        month: "short", day: "numeric", year: "numeric", 
        hour: "numeric", minute: "2-digit", hour12: true 
      }),
      cashier: currentUser?.full_name || "Cashier",
      items: [...cart]
    };

    addSale({
      user_id: currentUser?.user_id || 2,
      total_amount: total,
      payment_method: method,
      reference_no: refNo,
      items: cart.map((c) => ({
        menu_item_id: c.menu_item_id,
        quantity: c.qty,
        unit_price: Number(c.unit_price),
      })),
    });

    setReceiptData(receipt);
    setCart([]);
    setQrData(null);
    setPaymentMethod("Cash");
  };

  const handlePrint = () => window.print();

  const handleOpenAddItem = () => {
    if (!isOwner) return;
    setEditingItem(null);
    setItemFormData({ item_name: "", category: "Goat Dishes", unit_price: "", unit_cost: "", image_url: "" });
    setIsItemModalOpen(true);
  };

  const handleOpenEditItem = (item) => {
    if (!isOwner) return;
    setEditingItem(item.menu_item_id);
    setItemFormData({ ...item });
    setIsItemModalOpen(true);
  };

  const handleSubmitItem = async (e) => {
    e.preventDefault();
    if (!isOwner) return;

    const name = (itemFormData.item_name || "").trim();

    const duplicate = menuItems.some(
      (m) =>
        (m.item_name || "").trim().toLowerCase() === name.toLowerCase() &&
        m.menu_item_id !== editingItem
    );
    if (duplicate) {
      const el = document.getElementById("pos-item-name");
      el?.setCustomValidity("This item already exists.");
      el?.reportValidity();
      return;
    }

    const data = {
      ...itemFormData,
      item_name: name,
      unit_price: parseFloat(itemFormData.unit_price),
      unit_cost: parseFloat(itemFormData.unit_cost) || 0,
    };

    if (editingItem) {
      await updateMenuItem(editingItem, data);
    } else {
      await addMenuItem(data);
    }
    setIsItemModalOpen(false);
  };

  const confirmDeleteItem = (item) => {
    if (!isOwner) return;
    setTargetItem(item);
    setIsConfirmOpen(true);
  };

  const executeDelete = async () => {
    if (!isOwner) return;
    if (targetItem) {
      await deleteMenuItem(targetItem.menu_item_id);
      setIsConfirmOpen(false);
      setTargetItem(null);
    }
  };

  const handleImageUpload = (file) => {
    if (!file || !isOwner) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setItemFormData((prev) => ({ ...prev, image_url: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const validateNumberField = (el, msg) => {
    if (el.value !== "" && Number(el.value) < 0) {
      el.setCustomValidity(msg);
      el.reportValidity();
    } else {
      el.setCustomValidity("");
    }
  };

  const validateRequiredField = (el) => {
    if (el.value.trim() === "") {
      el.setCustomValidity("Please fill out this field.");
    } else {
      el.setCustomValidity("");
    }
  };

  const handleInvalid = (msg) => (e) => {
    if (e.target.validity.valueMissing) {
      e.target.setCustomValidity("Please fill out this field.");
    } else {
      e.target.setCustomValidity(msg);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] fade-in print:block print:h-auto print:w-full overflow-hidden relative">
      
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6 flex flex-col overflow-hidden print:hidden h-[45vh] lg:h-full">
        <div className="flex justify-between items-center mb-4 shrink-0">
          <h3 className="text-xl font-bold text-brand-900">Menu Items</h3>
          
          {isOwner && (
            <button onClick={() => setIsMenuModalOpen(true)} className="btn-secondary py-1.5 px-3 text-sm flex items-center gap-2">
              <Settings size={16} /> Manage Menu
            </button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 pb-4">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {sortedMenuItems.map((item) => {
              const unavailable = isItemUnavailable(item);
              return (
                <button
                  key={item.menu_item_id}
                  onClick={() => addToCart(item)}
                  disabled={unavailable}
                  className={`border border-brand-100 rounded-xl overflow-hidden text-left transition-all group flex flex-col bg-white h-full relative
                    ${unavailable 
                      ? "opacity-90 cursor-not-allowed border-gray-200" 
                      : "hover:border-brand-500 hover:shadow-md"}`}
                >
                  <div className="w-full h-28 md:h-48 bg-brand-50 relative overflow-hidden flex items-center justify-center shrink-0">
                    {item.image_url ? (
                      <img 
                        src={item.image_url} 
                        alt={item.item_name} 
                        className={`w-full h-full object-cover transition-transform duration-500 
                          ${unavailable ? "blur-[2px] scale-105" : "group-hover:scale-110"}`}
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} 
                      />
                    ) : null}
                    <div className={`absolute inset-0 flex items-center justify-center text-brand-300 ${item.image_url ? 'hidden' : 'flex'}`}>
                      <ImageIcon size={32} />
                    </div>

                    {unavailable && (
                      <div className="absolute inset-0 bg-brand-950/30 flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-[11px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-full shadow-md">
                          <AlertCircle size={13} /> Not Available
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 flex flex-col justify-between flex-1">
                    <span className={`font-bold text-sm leading-tight mb-2 ${unavailable ? "text-gray-500" : "text-brand-900 group-hover:text-brand-700"}`}>
                      {item.item_name}
                    </span>
                    <span className={`text-lg font-extrabold tabular-nums ${unavailable ? "text-gray-400 line-through" : "text-brand-600"}`}>
                      ₱{Number(item.unit_price || 0).toFixed(2)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-brand-100 flex flex-col print:hidden h-[45vh] lg:h-full shrink-0">
        <div className="p-4 md:p-6 flex flex-col flex-1 overflow-hidden">
          <h3 className="text-xl font-bold text-brand-900 mb-4 shrink-0">Current Order</h3>
          <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
            {cart.length === 0 ? (
              <div className="text-center py-10 text-brand-400 font-medium">No items yet.<br/>Click a menu item to add.</div>
            ) : (
              cart.map((item) => (
                <div key={item.menu_item_id} className="flex items-center justify-between bg-brand-50 p-3 rounded-xl border border-brand-100">
                  <div className="flex-1 pr-2">
                    <p className="font-bold text-sm text-brand-900 leading-tight">{item.item_name}</p>
                    <p className="text-xs text-brand-600 font-medium tabular-nums mt-0.5">₱{Number(item.unit_price).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-white border border-brand-200 rounded-md shadow-sm">
                      <button onClick={() => updateQty(item.menu_item_id, -1)} disabled={item.qty <= 1} className="w-6 h-6 flex items-center justify-center text-brand-600 hover:bg-brand-100 rounded-l-md transition-colors disabled:opacity-30 disabled:hover:bg-transparent">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      </button>
                      <div className="w-6 text-center text-brand-900 font-bold text-xs border-x border-brand-100 h-6 flex items-center justify-center">{item.qty}</div>
                      <button onClick={() => updateQty(item.menu_item_id, 1)} className="w-6 h-6 flex items-center justify-center text-brand-600 hover:bg-brand-100 rounded-r-md transition-colors">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      </button>
                    </div>
                    <button onClick={() => removeFromCart(item.menu_item_id)} className="text-brand-600 hover:text-brand-800 bg-brand-100 hover:bg-brand-200 p-1 rounded-md transition-colors ml-1"><X size={16} strokeWidth={2.5} /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-4 md:p-6 border-t border-brand-100 bg-white rounded-b-2xl shrink-0">
          <div className="flex justify-between items-center mb-4">
            <span className="text-brand-600 font-bold">Total</span>
            <span className="text-3xl font-extrabold text-brand-800 tabular-nums">₱{total.toFixed(2)}</span>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold text-brand-800 mb-2">Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setPaymentMethod("Cash")} className={`py-2.5 rounded-lg font-bold text-sm border flex items-center justify-center gap-2 transition-all ${paymentMethod === "Cash" ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm" : "border-brand-200 text-brand-500 hover:bg-brand-50"}`}><Banknote size={18} /> Cash</button>
              <button onClick={() => setPaymentMethod("GCash")} className={`py-2.5 rounded-lg font-bold text-sm border flex items-center justify-center gap-2 transition-all ${paymentMethod === "GCash" ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm" : "border-brand-200 text-brand-500 hover:bg-brand-50"}`}><Smartphone size={18} /> GCash</button>
            </div>
          </div>
          <button onClick={handleCheckout} disabled={cart.length === 0} className="w-full btn-primary py-4 text-lg">Checkout</button>
        </div>
      </div>

      {/* GCASH MODAL */}
      {qrData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden fade-in relative">
            <div className="bg-white p-6 text-center relative border-b border-gray-100">
              <button onClick={() => setQrData(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800"><X size={24} /></button>
              <div className="flex justify-center items-center gap-2 mb-1">
                <img src="/images/gcash-logo.png" alt="GCash Logo" className="w-8 h-8 object-contain" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                <div className="hidden w-8 h-8 bg-brand-600 rounded-full items-center justify-center text-white font-black italic text-xl shadow-sm">G</div>
                <span className="text-2xl font-bold tracking-tight text-gray-800">GCash</span>
              </div>
              <p className="text-gray-500 text-sm font-medium">Scan to Pay</p>
            </div>
            <div className="p-8 text-center bg-white">
              <p className="text-sm text-gray-500 font-medium mb-1">Paying to</p>
              <h4 className="text-lg font-bold text-gray-800 mb-6">Kambingan Eatery</h4>
              <div className="bg-white p-3 rounded-2xl border-2 border-gray-200 inline-block mb-6 shadow-sm">
                <img src="/images/my-gcash-qr.jpg" alt="GCash QR Code" className="w-48 h-48 object-contain" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                <div className="hidden w-48 h-48 flex-col items-center justify-center bg-gray-50 text-gray-400 text-sm font-medium border border-dashed border-gray-300 rounded-xl">
                  <ImageIcon size={48} className="mb-2 text-gray-300" />
                  <span>No QR Image</span>
                </div>
              </div>
              <p className="text-3xl font-black text-gray-900 mb-1 tabular-nums">₱{Number(qrData.amount || 0).toFixed(2)}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Reference No.</p>
              <p className="font-mono font-bold text-gray-700 mb-6">{qrData.refNo}</p>
              <button onClick={() => completeSale("GCash", qrData.refNo)} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 rounded-full mb-3 flex items-center justify-center gap-2 transition-colors shadow-lg shadow-brand-500/30"><CheckCircle2 size={20} /> Confirm Payment</button>
              <button onClick={() => setQrData(null)} className="w-full text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* RECEIPT MODAL */}
      {receiptData && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:bg-white print:p-0 print:static print:block print:z-auto print:backdrop-blur-none print:w-full">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[340px] p-6 fade-in relative print:shadow-none print:max-w-[350px] print:mx-auto print:my-4 print:border print:border-gray-200 print:relative print:top-0 print:left-0 max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-brand-950 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>Kambingan</h2>
              <p className="text-[10px] text-brand-600 font-bold tracking-widest uppercase">Eatery System</p>
              <div className="mt-2 text-xs text-brand-500">123 Main St, City</div>
              <div className="text-xs text-brand-500">Tel: 0912-345-6789</div>
            </div>
            <div className="border-t border-dashed border-brand-200 py-3 text-xs text-brand-600 space-y-1">
              <div className="flex justify-between"><span>Date:</span> <span className="font-semibold text-brand-900">{receiptData.date}</span></div>
              <div className="flex justify-between"><span>Cashier:</span> <span className="font-semibold text-brand-900">{receiptData.cashier}</span></div>
              <div className="flex justify-between"><span>Ref No:</span> <span className="font-semibold text-brand-900">{receiptData.refNo}</span></div>
              <div className="flex justify-between"><span>Payment:</span> <span className="font-semibold text-brand-900">{receiptData.method}</span></div>
            </div>
            <div className="border-t border-dashed border-brand-200 py-3">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-brand-500">
                    <th className="pb-2 font-semibold">Item</th>
                    <th className="pb-2 text-center font-semibold">Qty</th>
                    <th className="pb-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="text-brand-900">
                  {receiptData.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-1">{item.item_name}</td>
                      <td className="py-1 text-center">{item.qty}</td>
                      <td className="py-1 text-right tabular-nums">₱{(Number(item.unit_price || 0) * item.qty).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-dashed border-brand-200 pt-3 pb-6 flex justify-between items-center">
              <span className="text-sm font-bold text-brand-600">TOTAL</span>
              <span className="text-xl font-extrabold text-brand-950 tabular-nums">₱{Number(receiptData.total || 0).toFixed(2)}</span>
            </div>
            <div className="text-center text-[10px] text-brand-500 mt-2">
              <p className="font-semibold">Thank you for dining with us!</p>
              <p>This serves as your official receipt.</p>
            </div>
            <div className="mt-8 flex gap-2 print:hidden sticky bottom-0 bg-white pt-2">
              <button onClick={handlePrint} className="flex-1 btn-primary py-2 text-sm flex items-center justify-center gap-1.5"><Printer size={14} /> Print</button>
              <button onClick={() => setReceiptData(null)} className="flex-1 btn-secondary py-2 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE MENU MODAL (OWNER ONLY) */}
      {isMenuModalOpen && isOwner && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 fade-in flex flex-col max-h-[90vh] relative">
            <div className="flex justify-between items-center mb-4 border-b border-brand-50 pb-4">
              <h3 className="text-xl font-bold text-brand-900">Menu Management</h3>
              <button onClick={() => setIsMenuModalOpen(false)} className="text-brand-400 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 p-1.5 rounded-lg transition-colors"><X size={20} strokeWidth={2.5} /></button>
            </div>
            <div className="overflow-y-auto pr-2 flex-1">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-50 text-brand-800 uppercase text-xs font-bold sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Item Name</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right rounded-tr-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-50">
                  {menuItems.map((item) => (
                    <tr key={item.menu_item_id} className="hover:bg-brand-50/50 transition-colors group">
                      <td className="px-4 py-3 font-bold text-brand-900">{item.item_name}</td>
                      <td className="px-4 py-3 text-brand-600 tabular-nums">₱{Number(item.unit_price || 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-brand-500">{item.category}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button onClick={() => handleOpenEditItem(item)} className="text-brand-500 hover:text-brand-800 p-1.5 bg-brand-50 hover:bg-brand-100 rounded-md transition-colors inline-flex items-center justify-center" title="Edit Item"><Edit2 size={16} /></button>
                        <button onClick={() => confirmDeleteItem(item)} className="text-red-400 hover:text-red-700 p-1.5 bg-red-50 hover:bg-red-100 rounded-md transition-colors inline-flex items-center justify-center" title="Delete Item"><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 pt-4 border-t border-brand-100 flex justify-end">
              <button onClick={handleOpenAddItem} className="btn-primary py-2.5 px-6 flex items-center gap-2 shadow-md"><Plus size={18} /> Add Menu Item</button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT ITEM MODAL (OWNER ONLY) */}
      {isItemModalOpen && isOwner && (
        <div className="fixed inset-0 bg-brand-950/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 fade-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-brand-900 mb-4">{editingItem ? "Edit Menu Item" : "Add New Menu Item"}</h3>
            <form onSubmit={handleSubmitItem} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Item Name</label>
                <input
                  id="pos-item-name"
                  required
                  type="text"
                  className="input-field"
                  value={itemFormData.item_name}
                  onChange={(e) => {
                    setItemFormData({...itemFormData, item_name: e.target.value});
                    validateRequiredField(e.target);
                    const name = e.target.value.trim().toLowerCase();
                    const dup = menuItems.some(
                      (m) =>
                        (m.item_name || "").trim().toLowerCase() === name &&
                        m.menu_item_id !== editingItem
                    );
                    if (dup && name) {
                      e.target.setCustomValidity("This item already exists.");
                      e.target.reportValidity();
                    }
                  }}
                  onInvalid={handleInvalid("This item already exists.")}
                  placeholder="e.g. Goat Kilawin"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Price (₱)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={itemFormData.unit_price}
                    onChange={(e) => {
                      setItemFormData({...itemFormData, unit_price: e.target.value});
                      if (e.target.value === "") e.target.setCustomValidity("");
                      else validateNumberField(e.target, "Price cannot be negative.");
                    }}
                    onInvalid={handleInvalid("Price cannot be negative.")}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-800 mb-1">Cost (₱)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={itemFormData.unit_cost}
                    onChange={(e) => {
                      setItemFormData({...itemFormData, unit_cost: e.target.value});
                      if (e.target.value === "") e.target.setCustomValidity("");
                      else validateNumberField(e.target, "Cost cannot be negative.");
                    }}
                    onInvalid={handleInvalid("Cost cannot be negative.")}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Category</label>
                <select className="input-field" value={itemFormData.category} onChange={(e) => setItemFormData({...itemFormData, category: e.target.value})}>
                  <option value="Goat Dishes">Goat Dishes</option>
                  <option value="Pork Dishes">Pork Dishes</option>
                  <option value="Chicken Dishes">Chicken Dishes</option>
                  <option value="Rice">Rice</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Noodles & Soups">Noodles & Soups</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Item Image</label>
                <div className="border-2 border-dashed border-brand-300 rounded-xl p-6 flex flex-col items-center justify-center text-brand-500 bg-brand-50/50 hover:bg-brand-50 transition-colors cursor-pointer relative overflow-hidden h-40" onClick={() => document.getElementById('image-upload').click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files[0]; handleImageUpload(file); }}>
                  {itemFormData.image_url ? (
                    <>
                      <img src={itemFormData.image_url} alt="Preview" className="w-full h-full object-cover absolute inset-0" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity text-white text-sm font-bold">Click to change image</div>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={32} className="mb-2 text-brand-400" />
                      <p className="text-sm font-medium text-center">Click to upload or drag & drop</p>
                      <p className="text-xs text-brand-400 mt-1">PNG, JPG up to 2MB</p>
                    </>
                  )}
                </div>
                <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files[0])} />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsItemModalOpen(false)} className="w-1/2 btn-secondary">Cancel</button>
                <button type="submit" className="w-1/2 btn-primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRM MODAL */}
      <ConfirmModal 
        isOpen={isConfirmOpen && isOwner}
        title="Delete Menu Item"
        message={`Are you sure you want to delete "${targetItem?.item_name}"? This action cannot be undone.`}
        onConfirm={executeDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />

    </div>
  );
}