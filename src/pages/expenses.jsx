import { useState } from "react";
import { useData } from "../context/DataContext";
import { Plus, Trash2 } from "lucide-react";

export default function Expenses() {
  const { expenses, addExpense, deleteExpense, stats } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ description: "", amount: "", expense_date: new Date().toISOString().slice(0,10) });

  const handleSubmit = (e) => {
    e.preventDefault();
    addExpense({
      ...formData,
      amount: parseFloat(formData.amount),
      user_id: 1
    });
    setIsModalOpen(false);
    setFormData({ description: "", amount: "", expense_date: new Date().toISOString().slice(0,10) });
  };

  return (
    <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-brand-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-brand-900">Expense Records</h3>
            <p className="text-sm text-brand-500">Log your daily operational costs</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary">
            <Plus size={18} /> Add Expense
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {expenses.map((exp) => (
                <tr key={exp.expense_id} className="hover:bg-brand-50/50">
                  <td className="px-6 py-4 text-brand-600 font-medium">{exp.expense_date}</td>
                  <td className="px-6 py-4 font-bold text-brand-900">{exp.description}</td>
                  {/* 👇 ITO ANG NA-FIX */}
                  <td className="px-6 py-4 font-bold text-brand-800 tabular-nums">- ₱{Number(exp.amount || 0).toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => { if(window.confirm("Delete this expense?")) deleteExpense(exp.expense_id) }} className="text-brand-600 hover:text-brand-900 font-bold text-xs uppercase inline-flex items-center gap-1">
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr><td colSpan="4" className="text-center py-8 text-brand-400">No expenses recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6 h-fit">
        <h3 className="text-lg font-bold text-brand-900 mb-4">Today's Summary</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-brand-50">
            <span className="text-brand-600 font-semibold">Total Sales</span>
            {/* 👇 ITO ANG NA-FIX */}
            <span className="font-bold text-brand-700 tabular-nums">₱{Number(stats.todaySales || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b border-brand-50">
            <span className="text-brand-600 font-semibold">Total Expenses</span>
            {/* 👇 ITO ANG NA-FIX */}
            <span className="font-bold text-brand-800 tabular-nums">- ₱{Number(stats.todayExpenses || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-brand-900 font-bold text-lg">Est. Profit</span>
            {/* 👇 ITO ANG NA-FIX */}
            <span className={`font-extrabold text-2xl tabular-nums ${Number(stats.estimatedProfit) >= 0 ? 'text-brand-700' : 'text-brand-900'}`}>
              ₱{Number(stats.estimatedProfit || 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in">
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
    </div>
  );
}