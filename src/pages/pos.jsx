import { useState } from "react";
import { useData } from "../context/DataContext";
import { QRCodeSVG } from "qrcode.react";

export default function POS() {
  const { menuItems, addSale, addInventoryItem, inventory } = useData();
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [qrData, setQrData] = useState(null);

  // Add item to cart
  const addToCart = (item) => {
    const existing = cart.find((c) => c.menu_item_id === item.menu_item_id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.menu_item_id === item.menu_item_id
            ? { ...c, qty: c.qty + 1 }
            : c
        )
      );
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  // Remove item from cart
  const removeFromCart = (id) => {
    setCart(cart.filter((c) => c.menu_item_id !== id));
  };

  // Calculate total
  const total = cart.reduce((sum, item) => sum + item.unit_price * item.qty, 0);

  // Handle Checkout
  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (paymentMethod === "QR") {
      // Generate QR Data
      const refNo = "KMB-" + Date.now().toString().slice(-6);
      setQrData({ refNo, amount: total });
    } else {
      // Cash Payment - Complete immediately
      completeSale("Cash", "CASH-" + Date.now());
    }
  };

  // Finalize Sale
  const completeSale = (method, refNo) => {
    addSale({
      user_id: 2, // Assuming cashier is user_id 2
      total_amount: total,
      payment_method: method,
      reference_no: refNo,
    });

    // Deduct inventory (simple simulation for demo)
    // In real system, you'd loop through recipes. Here, we just alert.
    alert(`✅ Sale Completed! Total: ₱${total.toFixed(2)}\nMethod: ${method}\nRef: ${refNo}`);
    
    // Reset
    setCart([]);
    setQrData(null);
    setPaymentMethod("Cash");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-120px)] fade-in">
      
      {/* LEFT: MENU ITEMS */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col overflow-hidden">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Menu Items</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-4">
          {menuItems.map((item) => (
            <button
              key={item.menu_item_id}
              onClick={() => addToCart(item)}
              className="border border-gray-200 rounded-xl p-4 text-left hover:border-brand-500 hover:shadow-md transition-all group flex flex-col justify-between h-28"
            >
              <span className="font-bold text-gray-700 group-hover:text-brand-700">{item.item_name}</span>
              <span className="text-lg font-extrabold text-brand-600">₱{item.unit_price}</span>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: CART */}
      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Current Order</h3>
        
        {/* Cart List */}
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
          {cart.length === 0 ? (
            <div className="text-center py-10 text-gray-400 font-medium">
              No items yet.<br/>Click a menu item to add.
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.menu_item_id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div>
                  <p className="font-bold text-sm text-gray-800">{item.item_name}</p>
                  <p className="text-xs text-gray-500">₱{item.unit_price} × {item.qty}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-700">₱{(item.unit_price * item.qty).toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.menu_item_id)} className="text-red-400 hover:text-red-600 text-sm font-bold">✕</button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-500 font-medium">Total</span>
            <span className="text-3xl font-extrabold text-brand-700">₱{total.toFixed(2)}</span>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-2">Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setPaymentMethod("Cash")}
                className={`py-2 rounded-lg font-bold text-sm border transition-all ${paymentMethod === "Cash" ? "bg-brand-50 border-brand-500 text-brand-700" : "border-gray-200 text-gray-500"}`}
              >
                💵 Cash
              </button>
              <button
                onClick={() => setPaymentMethod("QR")}
                className={`py-2 rounded-lg font-bold text-sm border transition-all ${paymentMethod === "QR" ? "bg-brand-50 border-brand-500 text-brand-700" : "border-gray-200 text-gray-500"}`}
              >
                📱 QR / E-Wallet
              </button>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full btn-primary py-4 text-lg"
          >
            Checkout
          </button>
        </div>
      </div>

      {/* QR MODAL */}
      {qrData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center fade-in relative">
            <h3 className="text-2xl font-extrabold text-gray-800 mb-1">Scan to Pay</h3>
            <p className="text-sm text-gray-500 mb-6">Kambingan Eatery</p>
            
            <div className="bg-white p-4 rounded-2xl border-2 border-brand-100 inline-block mb-4 shadow-sm">
              <QRCodeSVG 
                value={`KAMBINGAN-EATERY|Ref:${qrData.refNo}|Amount:${qrData.amount}`} 
                size={200}
                fgColor="#15803d"
              />
            </div>
            
            <p className="text-xs text-gray-400 font-medium mb-1">Reference Number</p>
            <p className="font-mono font-bold text-gray-800 mb-4">{qrData.refNo}</p>
            
            <p className="text-3xl font-extrabold text-brand-700 mb-6">₱{qrData.amount.toFixed(2)}</p>
            
            <button 
              onClick={() => completeSale("QR", qrData.refNo)}
              className="w-full btn-primary py-3.5 mb-3"
            >
              ✅ Confirm Payment Received
            </button>
            <button 
              onClick={() => setQrData(null)}
              className="w-full text-sm font-semibold text-gray-500 hover:text-gray-800"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}