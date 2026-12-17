import { useState, useMemo } from "react";
import { Printer, Search, Banknote, Smartphone, Receipt, TrendingUp, X, Lock, Calculator } from "lucide-react";
import { useData } from "../context/DataContext";
import AlertModal from "../components/alertModal";

export default function CashierReport() {
  const { sales, stats, saveDailyClosing } = useData();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const cashierId = currentUser?.user_id;

  const [period, setPeriod] = useState("daily"); // daily | weekly | monthly
  const [search, setSearch] = useState("");

  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);
  const [actualCash, setActualCash] = useState("");
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: "", message: "", type: "success" });

  // Only this cashier's sales
  const mySales = useMemo(() => {
    return (sales || []).filter((s) => Number(s.user_id) === Number(cashierId));
  }, [sales, cashierId]);

  const localDateStr = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const todayStr = localDateStr(new Date());

  // Date boundaries for selected period
  const { rangeStart, rangeEnd } = useMemo(() => {
    const now = new Date();
    if (period === "daily") {
      return { rangeStart: todayStr, rangeEnd: todayStr };
    }
    if (period === "weekly") {
      const mondayOffset = (now.getDay() + 6) % 7;
      const monday = new Date(now);
      monday.setDate(now.getDate() - mondayOffset);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return { rangeStart: localDateStr(monday), rangeEnd: localDateStr(sunday) };
    }
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { rangeStart: localDateStr(first), rangeEnd: localDateStr(last) };
  }, [period, todayStr]);

  const periodSales = useMemo(() => {
    return mySales.filter((s) => {
      const d = String(s.sale_datetime || "").slice(0, 10);
      return d >= rangeStart && d <= rangeEnd;
    });
  }, [mySales, rangeStart, rangeEnd]);

  const filteredSales = useMemo(() => {
    return periodSales.filter((s) => {
      if (!search) return true;
      const q = search.toLowerCase().trim();
      const method = String(s.payment_method || "").toLowerCase();
      if (q === "cash" || q === "gcash") return method === q;
      return method.includes(q);
    });
  }, [periodSales, search]);

  const hasFilter = !!search;
  const clearFilters = () => setSearch("");

  const totalSales = filteredSales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
  const totalCount = filteredSales.length;

  const cashTotal = filteredSales
    .filter((s) => String(s.payment_method).toLowerCase() === "cash")
    .reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
  const cashCount = filteredSales.filter((s) => String(s.payment_method).toLowerCase() === "cash").length;

  const gcashTotal = filteredSales
    .filter((s) => String(s.payment_method).toLowerCase() === "gcash")
    .reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
  const gcashCount = filteredSales.filter((s) => String(s.payment_method).toLowerCase() === "gcash").length;

  const periodLabel =
    period === "daily" ? "Today" : period === "weekly" ? "This Week" : "This Month";

  const handlePrint = () => window.print();

  // Expected cash = today's sales - today's expenses (mula sa stats)
  const expectedCash = stats.todaySales - stats.todayExpenses;

  const handleCloseDay = async () => {
    const actual = parseFloat(actualCash) || 0;
    const variance = actual - expectedCash;

    const result = await saveDailyClosing(actual, expectedCash, variance);
    if (result.success) {
      setAlertConfig({
        isOpen: true,
        title: "Day Closed Successfully!",
        message: `Expected Cash: ₱${expectedCash.toFixed(2)}\nActual Cash: ₱${actual.toFixed(2)}\nVariance: ₱${variance.toFixed(2)}`,
        type: "success"
      });
      setIsClosingModalOpen(false);
      setActualCash("");
    } else {
      setAlertConfig({ isOpen: true, title: "Error", message: result.error, type: "error" });
    }
  };

  const validateNumberField = (el, msg) => {
    if (el.value !== "" && Number(el.value) < 0) {
      el.setCustomValidity(msg);
      el.reportValidity();
    } else {
      el.setCustomValidity("");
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-900">My Sales Report</h1>
          <p className="text-sm text-gray-500">
            Transactions handled by <span className="font-semibold text-brand-800">{currentUser?.full_name || "Cashier"}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsClosingModalOpen(true)}
            className="btn-primary print:hidden !bg-brand-900 hover:!bg-brand-950"
          >
            <Lock size={16} /> Close Day
          </button>
          <button onClick={handlePrint} className="btn-secondary print:hidden">
            <Printer size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* PERIOD FILTER */}
      <div className="card print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-brand-800">Report Period</p>
            <p className="text-xs text-brand-500 mt-0.5">
              {rangeStart} to {rangeEnd}
            </p>
          </div>
          <div className="inline-flex bg-brand-50 border border-brand-200 rounded-full p-1">
            {["daily", "weekly", "monthly"].map((p) => (
              <button
                key={p}
                onClick={() => { setPeriod(p); clearFilters(); }}
                className={`px-5 py-1.5 rounded-full text-sm font-semibold capitalize transition-all ${
                  period === p
                    ? "bg-brand-700 text-white shadow-sm"
                    : "text-brand-700 hover:bg-brand-100"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card bg-brand-50/60">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">Cash</p>
              <p className="text-2xl font-extrabold text-brand-900 mt-3 tabular-nums">
                ₱{cashTotal.toFixed(2)}
              </p>
              <p className="text-xs text-brand-600 mt-1">
                {cashCount} paid in cash
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-white text-brand-700 flex items-center justify-center shadow-sm shrink-0">
              <Banknote size={18} />
            </div>
          </div>
        </div>

        <div className="card bg-brand-50/60">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">GCash</p>
              <p className="text-2xl font-extrabold text-brand-900 mt-3 tabular-nums">
                ₱{gcashTotal.toFixed(2)}
              </p>
              <p className="text-xs text-brand-600 mt-1">
                {gcashCount} paid via GCash
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-white text-brand-700 flex items-center justify-center shadow-sm shrink-0">
              <Smartphone size={18} />
            </div>
          </div>
        </div>

        <div className="card bg-brand-800 border-brand-800 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-100 uppercase tracking-wider">
                Total Sales ({periodLabel})
              </p>
              <p className="text-2xl font-extrabold text-white mt-3 tabular-nums">
                ₱{totalSales.toFixed(2)}
              </p>
              <p className="text-xs text-brand-200 mt-1">
                {totalCount} transaction{totalCount === 1 ? "" : "s"}
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-brand-700 text-white flex items-center justify-center shrink-0">
              <TrendingUp size={18} />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative print:hidden">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by payment method (Cash / GCash)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-11 pr-11"
        />
        {hasFilter && (
          <button
            onClick={clearFilters}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-900 p-1"
            title="Clear search"
          >
            <X size={16} strokeWidth={3} />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card !p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt size={18} className="text-brand-700" />
            <h3 className="text-sm font-bold text-brand-900">
              {periodLabel} Transactions
            </h3>
          </div>
          <span className="text-xs font-semibold text-brand-600">
            Showing {filteredSales.length} of {periodSales.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-brand-800 text-white uppercase text-xs tracking-wide">
              <tr>
                <th className="text-left px-6 py-3.5 font-bold">Date & Time</th>
                <th className="text-left px-6 py-3.5 font-bold">Payment</th>
                <th className="text-right px-6 py-3.5 font-bold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-12 text-gray-400">
                    {periodSales.length === 0
                      ? `No sales in this ${period === "daily" ? "day" : period === "weekly" ? "week" : "month"}.`
                      : "No transactions match your search."}
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.sale_id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 text-brand-700">{s.sale_datetime}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        String(s.payment_method).toLowerCase() === "gcash"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-brand-100 text-brand-800"
                      }`}>
                        {String(s.payment_method).toLowerCase() === "gcash" ? <Smartphone size={12} /> : <Banknote size={12} />}
                        {s.payment_method || "Cash"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-brand-900 tabular-nums">
                      ₱{Number(s.total_amount || 0).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CLOSE DAY MODAL */}
      {isClosingModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center text-brand-700"><Calculator size={20} /></div>
              <div>
                <h3 className="text-xl font-bold text-brand-900">Close Day</h3>
                <p className="text-xs text-brand-500">Reconcile your cash drawer</p>
              </div>
            </div>
            <div className="bg-brand-50 rounded-xl p-4 mb-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-brand-600 font-medium">Expected Cash:</span>
                <span className="font-bold text-brand-900 tabular-nums">₱{Number(expectedCash || 0).toFixed(2)}</span>
              </div>
              <p className="text-[10px] text-brand-500 italic">Total Sales (₱{Number(stats.todaySales || 0).toFixed(2)}) - Expenses (₱{Number(stats.todayExpenses || 0).toFixed(2)})</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-bold text-brand-800 mb-2">Actual Cash in Drawer (₱)</label>
              <input
                required
                type="number"
                step="0.01"
                className="input-field text-lg font-bold"
                value={actualCash}
                onChange={(e) => {
                  setActualCash(e.target.value);
                  if (e.target.value === "") e.target.setCustomValidity("");
                  else validateNumberField(e.target, "Actual Cash cannot be negative.");
                }}
                onInvalid={handleInvalid("Actual Cash cannot be negative.")}
                placeholder="0.00"
                autoFocus
              />
            </div>
            {actualCash && (
              <div className={`p-3 rounded-xl mb-4 border ${parseFloat(actualCash) >= expectedCash ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                <div className="flex justify-between text-sm font-bold">
                  <span>Variance:</span>
                  <span>₱{(parseFloat(actualCash) - expectedCash).toFixed(2)}</span>
                </div>
                <p className="text-[10px] mt-1 font-medium">{parseFloat(actualCash) >= expectedCash ? "Sobra (Overage)" : "Kulang (Shortage)"}</p>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setIsClosingModalOpen(false)} className="w-1/2 btn-secondary">Cancel</button>
              <button onClick={handleCloseDay} className="w-1/2 btn-primary">Save & Close</button>
            </div>
          </div>
        </div>
      )}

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