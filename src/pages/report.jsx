import { useState } from "react";
import { useData } from "../context/DataContext";
import { Banknote, TrendingDown, TrendingUp, Printer, X } from "lucide-react";

export default function Reports() {
  const { sales, expenses } = useData();
  
  // 👇 FIX: Gamitin ang local date imbes na UTC
  const getLocalDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [selectedDate, setSelectedDate] = useState(getLocalDate());

  const filteredSales = sales.filter(s => s.sale_datetime && s.sale_datetime.slice(0, 10) === selectedDate);
  const filteredExpenses = expenses.filter(e => e.expense_date === selectedDate);

  const totalSales = filteredSales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const profit = totalSales - totalExpenses;

  const handlePrint = () => {
    window.print();
  };

  const cards = [
    { 
      title: "Total Sales", 
      value: totalSales, 
      icon: <Banknote size={22} />, 
      containerClass: "bg-brand-50 border-brand-100", 
      textColor: "text-brand-800",
      labelColor: "text-brand-600",
      iconClass: "text-brand-600",
      subtitle: `${filteredSales.length} transactions`
    },
    { 
      title: "Total Expenses", 
      value: totalExpenses, 
      icon: <TrendingDown size={22} />, 
      containerClass: "bg-brand-900 border-brand-800 shadow-md", 
      textColor: "text-white",
      labelColor: "text-brand-200",
      iconClass: "text-brand-300",
      subtitle: `${filteredExpenses.length} recorded expenses`
    },
    { 
      title: "Net Profit", 
      value: profit, 
      icon: <TrendingUp size={22} />, 
      containerClass: "bg-white border-brand-200", 
      textColor: "text-brand-900",
      labelColor: "text-brand-600",
      iconClass: "text-brand-600",
      subtitle: "Sales minus Expenses"
    },
  ];

  return (
    <div className="fade-in space-y-6 print:bg-white print:p-0">
      
      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6 flex flex-col sm:flex-row justify-between items-center gap-4 print:hidden">
        <div>
          <h3 className="text-xl font-bold text-brand-900">Business Reports</h3>
          <p className="text-sm text-brand-500">Generate and view daily summaries</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-auto">
            <input 
              type="date" 
              className={`input-field w-full sm:w-auto ${selectedDate ? "pr-9" : ""}`}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            {selectedDate && (
              <button 
                onClick={() => setSelectedDate("")} 
                className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-900 p-1"
                title="Clear Date Filter"
              >
                <X size={16} strokeWidth={3} />
              </button>
            )}
          </div>
          <button onClick={handlePrint} className="btn-primary whitespace-nowrap flex items-center gap-2">
            <Printer size={18} /> Export PDF
          </button>
        </div>
      </div>

      <div className="hidden print:block mb-8 text-center border-b border-gray-300 pb-6">
        <h1 className="text-3xl font-bold text-gray-800" style={{ fontFamily: "'Playfair Display', serif" }}>Kambingan Eatery</h1>
        <p className="text-sm text-gray-500">Business Report for {selectedDate ? new Date(selectedDate).toLocaleDateString("en-PH", { month: 'long', day: 'numeric', year: 'numeric' }) : "All Dates"}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4">
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            className={`rounded-2xl p-6 border shadow-sm ${card.containerClass} print:border-gray-300 print:shadow-none print:p-4`}
          >
            <div className="flex justify-between items-start mb-4 print:mb-2">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${card.labelColor} print:text-gray-500`}>
                  {card.title}
                </p>
                <p className={`text-3xl font-extrabold tracking-tight tabular-nums mt-2 ${card.textColor} print:text-black print:text-2xl print:mt-1`}>
                  ₱{card.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
                <p className={`text-xs mt-2 font-medium ${idx === 1 ? 'text-brand-300' : 'text-brand-500'} print:text-gray-500 print:mt-1`}>
                  {card.subtitle}
                </p>
              </div>
              <div className={`${card.iconClass} print:hidden`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-brand-100 p-6 print:shadow-none print:border-gray-300 print:p-4">
        <h4 className="font-bold text-brand-900 mb-4 text-lg print:text-black">Transaction Breakdown</h4>
        <div className="overflow-x-auto rounded-xl border border-brand-100 print:border-gray-300">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider print:bg-gray-200 print:text-black print:border-b print:border-gray-300">
              <tr>
                <th className="px-6 py-4 print:px-2 print:py-2">Type</th>
                <th className="px-6 py-4 print:px-2 print:py-2">Details</th>
                <th className="px-6 py-4 text-right print:px-2 print:py-2">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white print:divide-gray-200">
              {filteredSales.map(s => (
                <tr key={`sale-${s.sale_id}`}>
                  <td className="px-6 py-4 print:px-2 print:py-2"><span className="text-brand-600 font-bold print:text-black">Sale</span></td>
                  <td className="px-6 py-4 text-brand-600 print:px-2 print:py-2 print:text-gray-600">Ref: {s.payment_method} - {s.sale_id}</td>
                  <td className="px-6 py-4 text-right font-bold text-brand-700 tabular-nums print:px-2 print:py-2 print:text-black">+ ₱{Number(s.total_amount || 0).toFixed(2)}</td>
                </tr>
              ))}
              {filteredExpenses.map(e => (
                <tr key={`exp-${e.expense_id}`}>
                  <td className="px-6 py-4 print:px-2 print:py-2"><span className="text-brand-900 font-bold print:text-black">Expense</span></td>
                  <td className="px-6 py-4 text-brand-600 print:px-2 print:py-2 print:text-gray-600">{e.description}</td>
                  <td className="px-6 py-4 text-right font-bold text-brand-800 tabular-nums print:px-2 print:py-2 print:text-black">- ₱{Number(e.amount || 0).toFixed(2)}</td>
                </tr>
              ))}
              {filteredSales.length === 0 && filteredExpenses.length === 0 && (
                <tr><td colSpan="3" className="text-center py-8 text-brand-400 font-medium print:text-gray-500">No transactions for this date.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="hidden print:block mt-12 text-center text-xs text-gray-400">
        <p>Generated by Kambingan POS System on {new Date().toLocaleString()}</p>
      </div>

    </div>
  );
}