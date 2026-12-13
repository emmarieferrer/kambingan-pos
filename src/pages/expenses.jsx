import { useState } from "react";
import { useData } from "../context/DataContext";
import { Plus, Trash2, Lock, Calculator, X } from "lucide-react";
import ConfirmModal from "../components/confirmModal";
import AlertModal from "../components/alertModal";

export default function Expenses() {
  const { expenses, addExpense, deleteExpense, stats, saveDailyClosing } = useData();

  // 👇 HELPER: Local Date (Hindi UTC)
  const getLocalDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ description: "", amount: "", expense_date: getLocalDate() });

  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);
  const [actualCash, setActualCash] = useState("");

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [targetExpense, setTargetExpense] = useState(null);

  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: "", message: "", type: "success" });

  // 👇 Default na naka-set sa local current date
  const [filterDate, setFilterDate] = useState(getLocalDate());

  const filteredExpenses = expenses.filter((exp) => {
    if (!filterDate) return true;
    return exp.expense_date.slice(0, 10) === filterDate;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addExpense({
      ...formData,
      amount: parseFloat(formData.amount),
      user_id: 1
    });
    setIsModalOpen(false);
    setFormData({ description: "", amount: "", expense_date: getLocalDate() });
  };

  // 👇 Expected Cash = Sales - Expenses
  const expectedCash = stats.todaySales - stats.todayExpenses;

  const handleCloseDay = async () => {
    const actual = parseFloat(actualCash) || 0;
    const variance = actual - expectedCash; 

    const result = await saveDailyClosing(actual, expectedCash, variance);
    if (result.success) {
      setAlertConfig({ 
        isOpen: true, 
        title: "Day Closed!", 
        message: `Expected Cash: ₱${expectedCash.toFixed(2)}\nActual Cash: ₱${actual.toFixed(2)}\nVariance: ₱${variance.toFixed(2)}`, 
        type: "success" 
      });
      setIsClosingModalOpen(false);
      setActualCash("");
    } else {
      setAlertConfig({ 
        isOpen: true, 
        title: "Error", 
        message: result.error, 
        type: "error" 
      });
    }
  };

  const confirmDeleteExpense = (exp) => {
    setTargetExpense(exp);
    setIsConfirmOpen(true);
  };

  const executeDelete = () => {
    if (targetExpense) {
      deleteExpense(targetExpense.expense_id);
      setIsConfirmOpen(false);
      setTargetExpense(null);
    }
  };

  return (
    <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
      
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-brand-100 p-4 md:p-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Expense Records</h3>
            <p className="text-sm text-brand-500">Log your daily operational costs</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            
            <div className="relative w-full sm:w-auto">
              <input 
                type="date" 
                className={`input-field py-2 w-full sm:w-auto ${filterDate ? "pr-9" : ""}`}
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                title="Filter by date"
              />
              {filterDate && (
                <button 
                  onClick={() => setFilterDate("")} 
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-900 p-1"
                  title="Clear Date Filter"
                >
                  <X size={16} strokeWidth={3} />
                </button>
              )}
            </div>

            <button onClick={() => setIsModalOpen(true)} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 whitespace-nowrap">
              <Plus size={18} /> Add Expense
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {filteredExpenses.map((exp) => (
                <tr key={exp.expense_id} className="hover:bg-brand-50/50 transition-colors">
                  <td className="px-6 py-4 text-brand-600 font-medium">{exp.expense_date}</td>
                  <td className="px-6 py-4 font-bold text-brand-900">{exp.description}</td>
                  <td className="px-6 py-4 font-bold text-brand-800 tabular-nums">- ₱{Number(exp.amount || 0).toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => confirmDeleteExpense(exp)} 
                      className="p-2 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 rounded-lg transition-colors border border-red-100 inline-flex items-center justify-center"
                      title="Delete Expense"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-brand-400 font-medium">
                    {filterDate ? "No expenses found for this date." : "No expenses recorded yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6 h-fit flex flex-col">
        <h3 className="text-lg font-bold text-brand-900 mb-4">Today's Summary</h3>
        <div className="space-y-4 flex-1">
          <div className="flex justify-between items-center pb-4 border-b border-brand-50">
            <span className="text-brand-600 font-semibold">Total Sales</span>
            <span className="font-bold text-brand-700 tabular-nums">₱{Number(stats.todaySales || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b border-brand-50">
            <span className="text-brand-600 font-semibold">Total Expenses</span>
            <span className="font-bold text-brand-800 tabular-nums">- ₱{Number(stats.todayExpenses || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-brand-900 font-bold text-lg">Est. Profit</span>
            <span className={`font-extrabold text-2xl tabular-nums ${Number(stats.estimatedProfit) >= 0 ? 'text-brand-700' : 'text-brand-900'}`}>
              ₱{Number(stats.estimatedProfit || 0).toFixed(2)}
            </span>
          </div>
        </div>
        
        <button onClick={() => setIsClosingModalOpen(true)} className="mt-6 w-full bg-brand-900 hover:bg-brand-950 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all">
          <Lock size={18} /> Close Day
        </button>
      </div>

      {/* EXPENSE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-brand-900 mb-4">Record New Expense</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Description</label>
                <input required type="text" className="input-field" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="e.g. LPG Refill" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Amount (₱)</label>
                <input required type="number" step="0.01" className="input-field" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-800 mb-1">Date</label>
                <input required type="date" className="input-field" value={formData.expense_date} onChange={(e) => setFormData({...formData, expense_date: e.target.value})} />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-1/2 btn-secondary">Cancel</button>
                <button type="submit" className="w-1/2 btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              <input required type="number" step="0.01" className="input-field text-lg font-bold" value={actualCash} onChange={(e) => setActualCash(e.target.value)} placeholder="0.00" autoFocus />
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

      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="Delete Expense"
        message={`Are you sure you want to delete "${targetExpense?.description}"? This action cannot be undone.`}
        onConfirm={executeDelete}
        onCancel={() => setIsConfirmOpen(false)}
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