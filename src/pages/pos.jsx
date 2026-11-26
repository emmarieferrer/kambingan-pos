import { useState } from "react";
import { useData } from "../context/DataContext";
import { QRCodeSVG } from "qrcode.react";
import { Banknote, QrCode, X, CheckCircle2, Image as ImageIcon, Printer } from "lucide-react"; 

export default function POS() {
  const { menuItems, addSale } = useData();
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [qrData, setQrData] = useState(null);
  const [receiptData, setReceiptData] = useState(null);

  const addToCart = (item) => {
    const existing = cart.find((c) => c.menu_item_id === item.menu_item_id);
    if (existing) {
      setCart(cart.map((c) => c.menu_item_id === item.menu_item_id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const removeFromCart = (id) => setCart(cart.filter((c) => c.menu_item_id !== id));

  // 👇 I-CONVERT SA NUMBER ANG UNIT PRICE PARA HINDI MAG-ERROR SA MATH
  const total = cart.reduce((sum, item) => sum + Number(item.unit_price || 0) * item.qty, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === "QR") {
      const refNo = "KMB-" + Date.now().toString().slice(-6);
      setQrData({ refNo, amount: total });
    } else {
      completeSale("Cash", "CASH-" + Date.now().toString().slice(-6));
    }
  };

  const completeSale = (method, refNo) => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-120px)] fade-in print:block print:h-auto print:w-full">
      
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-brand-100 p-6 flex flex-col overflow-hidden print:hidden">
        <h3 className="text-xl font-bold text-brand-900 mb-4">Menu Items</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-4">
          {menuItems.map((item) => (
            <button
              key={item.menu_item_id}
              onClick={() => addToCart(item)}
              className="border border-brand-100 rounded-xl overflow-hidden text-left hover:border-brand-500 hover:shadow-md transition-all group flex flex-col bg-white h-full"
            >
              <div className="w-full h-32 bg-brand-50 relative overflow-hidden flex items-center justify-center">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.item_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                ) : null}
                <div className={`absolute inset-0 flex items-center justify-center text-brand-300 ${item.image_url ? 'hidden' : 'flex'}`}><ImageIcon size={32} /></div>
              </div>
              <div className="p-3 flex flex-col justify-between flex-1">
                <span className="font-bold text-sm text-brand-900 group-hover:text-brand-700 leading-tight mb-2">{item.item_name}</span>
                <span className="text-lg font-extrabold text-brand-600 tabular-nums">₱{Number(item.unit_price).toFixed(2)}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-brand-100 p-6 flex flex-col print:hidden">
        <h3 className="text-xl font-bold text-brand-900 mb-4">Current Order</h3>
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
          {cart.length === 0 ? (
            <div className="text-center py-10 text-brand-400 font-medium">No items yet.<br/>Click a menu item to add.</div>
          ) : (
            cart.map((item) => (
              <div key={item.menu_item_id} className="flex justify-between items-center bg-brand-50 p-3 rounded-xl border border-brand-100">
                <div>
                  <p className="font-bold text-sm text-brand-900">{item.item_name}</p>
                  <p className="text-xs text-brand-600 font-medium tabular-nums">₱{Number(item.unit_price).toFixed(2)} × {item.qty}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-brand-900 tabular-nums">₱{(Number(item.unit_price) * item.qty).toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.menu_item_id)} className="text-brand-400 hover:text-brand-800 transition-colors"><X size={16} strokeWidth={3} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-brand-100 pt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-brand-600 font-bold">Total</span>
            <span className="text-3xl font-extrabold text-brand-800 tabular-nums">₱{total.toFixed(2)}</span>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold text-brand-800 mb-2">Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setPaymentMethod("Cash")} className={`py-2.5 rounded-lg font-bold text-sm border flex items-center justify-center gap-2 transition-all ${paymentMethod === "Cash" ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm" : "border-brand-200 text-brand-500 hover:bg-brand-50"}`}><Banknote size={18} /> Cash</button>
              <button onClick={() => setPaymentMethod("QR")} className={`py-2.5 rounded-lg font-bold text-sm border flex items-center justify-center gap-2 transition-all ${paymentMethod === "QR" ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm" : "border-brand-200 text-brand-500 hover:bg-brand-50"}`}><QrCode size={18} /> QR / E-Wallet</button>
            </div>
          </div>
          <button onClick={handleCheckout} disabled={cart.length === 0} className="w-full btn-primary py-4 text-lg">Checkout</button>
        </div>
      </div>

      {qrData && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center fade-in relative">
            <h3 className="text-2xl font-extrabold text-brand-900 mb-1">Scan to Pay</h3>
            <p className="text-sm text-brand-500 font-medium mb-6">Kambingan Eatery</p>
            <div className="bg-white p-4 rounded-2xl border-2 border-brand-100 inline-block mb-4 shadow-sm">
              <QRCodeSVG value={`KAMBINGAN-EATERY|Ref:${qrData.refNo}|Amount:${qrData.amount}`} size={200} fgColor="#064e3b" />
            </div>
            <p className="text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">Reference Number</p>
            <p className="font-mono font-bold text-brand-900 mb-4">{qrData.refNo}</p>
            <p className="text-3xl font-extrabold text-brand-700 mb-6 tabular-nums">₱{Number(qrData.amount || 0).toFixed(2)}</p>
            <button onClick={() => completeSale("QR", qrData.refNo)} className="w-full btn-primary py-3.5 mb-3 flex items-center justify-center gap-2"><CheckCircle2 size={20} /> Confirm Payment</button>
            <button onClick={() => setQrData(null)} className="w-full text-sm font-bold text-brand-500 hover:text-brand-800 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {receiptData && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:bg-white print:p-0 print:static print:block print:z-auto print:backdrop-blur-none print:w-full">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[340px] p-6 fade-in relative print:shadow-none print:max-w-[350px] print:mx-auto print:my-4 print:border print:border-gray-200 print:relative print:top-0 print:left-0">
            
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
                      {/* 👇 ITO ANG NA-FIX */}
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

            <div className="mt-8 flex gap-2 print:hidden">
              <button 
                onClick={handlePrint} 
                className="flex-1 btn-primary py-2 text-sm flex items-center justify-center gap-1.5"
              >
                <Printer size={14} /> Print
              </button>
              <button 
                onClick={() => setReceiptData(null)} 
                className="flex-1 btn-secondary py-2 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}