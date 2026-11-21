import { useState } from "react";
import { useData } from "../context/DataContext";

export default function Reports() {
  const { sales, expenses, weeklySales } = useData();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  // Filter sales and expenses based on selected date
  const filteredSales = sales.filter(s => s.sale_datetime.slice(0, 10) === selectedDate);
  const filteredExpenses = expenses.filter(e => e.expense_date === selectedDate);

  const totalSales = filteredSales.reduce((sum, s) => sum + s.total_amount, 0);
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const profit = totalSales - totalExpenses;

  return (
    <div className="fade-in space-y-6">
      {/* Filter Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Business Reports</h3>
          <p className="text-sm text-gray-500">Generate and view daily summaries</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input 
            type="date" 
            className="input-field w-full sm:w-auto" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button className="btn-primary whitespace-nowrap">Export PDF</button>
        </div>
      </div>

      {/* Report Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-brand-50 to-white border-brand-100">
          <p className="text-sm font-bold text-brand-600 uppercase tracking-wider mb-2">Total Sales</p>
          <p className="text-4xl font-extrabold text-brand-800">₱{totalSales.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-2">{filteredSales.length} transactions</p>
        </div>
        <div className="card bg-gradient-to-br from-red-50 to-white border-red-100">
          <p className="text-sm font-bold text-red-600 uppercase tracking-wider mb-2">Total Expenses</p>
          <p className="text-4xl font-extrabold text-red-800">₱{totalExpenses.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-2">{filteredExpenses.length} recorded expenses</p>
        </div>
        <div className="card bg-gradient-to-br from-gray-50 to-white border-gray-200">
          <p className="text-sm font-bold text-gray-600 uppercase tracking-wider mb-2">Net Profit</p>
          <p className={`text-4xl font-extrabold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ₱{profit.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">Sales minus Expenses</p>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-bold text-gray-800 mb-4">Transaction Breakdown</h4>
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
            <tr>
              <th className="px-4 py-3 rounded-l-lg">Type</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3 text-right rounded-r-lg">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredSales.map(s => (
              <tr key={`sale-${s.sale_id}`}>
                <td className="px-4 py-3"><span className="text-brand-600 font-bold">Sale</span></td>
                <td className="px-4 py-3 text-gray-600">Ref: {s.payment_method} - {s.sale_id}</td>
                <td className="px-4 py-3 text-right font-bold text-brand-700">+ ₱{s.total_amount.toFixed(2)}</td>
              </tr>
            ))}
            {filteredExpenses.map(e => (
              <tr key={`exp-${e.expense_id}`}>
                <td className="px-4 py-3"><span className="text-red-500 font-bold">Expense</span></td>
                <td className="px-4 py-3 text-gray-600">{e.description}</td>
                <td className="px-4 py-3 text-right font-bold text-red-600">- ₱{e.amount.toFixed(2)}</td>
              </tr>
            ))}
            {filteredSales.length === 0 && filteredExpenses.length === 0 && (
              <tr><td colSpan="3" className="text-center py-6 text-gray-400">No transactions for this date.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}