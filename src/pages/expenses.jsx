import { useState } from "react";
import { useData } from "../context/DataContext";

export default function Expenses() {
  const { expenses, addExpense, deleteExpense, stats } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ description: "", amount: "", expense_date: new Date().toISOString().slice(0,10) });

  const handleSubmit = (e) => {
    e.preventDefault();
    addExpense({
      ...formData,
      amount: parseFloat(formData.amount),
      user_id: 1 // Assuming owner is logged in
    });
    setIsModalOpen(false);
    setFormData({ description: "", amount: "", expense_date: new Date().toISOString().slice(0,10) });
  };

  return (
    <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* EXPENSES TABLE */}
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Expense Records</h3>
            <p className="text-sm text-gray-500">Log your daily operational costs</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-full shadow-md transition-all">
            + Add Expense
          </button>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="px-4 py-3 rounded-tl-lg">Date</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3 text-right rounded-tr-lg">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {expenses.map((exp) => (
              <tr key={exp.expense_id} className="hover:bg-gray-50">
                <td className="px-4 py-4 text-gray-500 font-medium">{exp.expense_date}</td>
                <td className="px-4 py-4 font-bold text-gray-800">{exp.description}</td>
                <td className="px-4 py-4 font-bold text-red-600">- ₱{exp.amount.toFixed(2)}</td>
                <td className="px-4 py-4 text-right">
                  <button onClick={() => { if(window.confirm("Delete this expense?")) deleteExpense(exp.expense_id) }} className="text-red-400 hover:text-red-600 font-bold text-xs uppercase">Delete</button>
                </td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr><td colSpan="4" className="text-center py-8 text-gray-400">No expenses recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* SUMMARY CARD */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Today's Summary</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <span className="text-gray-500 font-medium">Total Sales</span>
            <span className="font-bold text-green-600">₱{stats.todaySales.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <span className="text-gray-500 font-medium">Total Expenses</span>
            <span className="font-bold text-red-600">- ₱{stats.todayExpenses.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-gray-800 font-bold text-lg">Est. Profit</span>
            <span className={`font-extrabold text-2xl ${stats.estimatedProfit >= 0 ? 'text-brand-700' : 'text-red-600'}`}>
              ₱{stats.estimatedProfit.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* ADD EXPENSE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 fade-in">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Record New Expense</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <input required type="text" className="input-field" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="e.g. LPG Refill" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Amount (₱)</label>
                <input required type="number" step="0.01" className="input-field" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
                <input required type="date" className="input-field" value={formData.expense_date} onChange={(e) => setFormData({...formData, expense_date: e.target.value})} />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-1/2 btn-secondary">Cancel</button>
                <button type="submit" className="w-1/2 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-full shadow-md transition-all">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}