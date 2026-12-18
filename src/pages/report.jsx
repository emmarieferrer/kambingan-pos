import { useState, useMemo } from "react";
import { Printer, Wallet, TrendingDown, TrendingUp, FileText } from "lucide-react";
import { useData, localDate } from "../context/DataContext";

export default function Reports() {
  const { sales, expenses } = useData();

  const [period, setPeriod] = useState("daily"); // daily | weekly | monthly

  const todayStr = localDate(new Date());

  // Date boundaries para sa Daily / Weekly / Monthly
  const { rangeStart, rangeEnd, periodLabel } = useMemo(() => {
    const now = new Date();
    if (period === "daily") {
      return { rangeStart: todayStr, rangeEnd: todayStr, periodLabel: "Today" };
    }
    if (period === "weekly") {
      const mondayOffset = (now.getDay() + 6) % 7;
      const monday = new Date(now);
      monday.setDate(now.getDate() - mondayOffset);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return {
        rangeStart: localDate(monday),
        rangeEnd: localDate(sunday),
        periodLabel: "This Week",
      };
    }
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      rangeStart: localDate(first),
      rangeEnd: localDate(last),
      periodLabel: "This Month",
    };
  }, [period, todayStr]);

  const filteredSales = useMemo(() => {
    return (sales || []).filter((s) => {
      const d = String(s.sale_datetime || "").slice(0, 10);
      return d >= rangeStart && d <= rangeEnd;
    });
  }, [sales, rangeStart, rangeEnd]);

  const filteredExpenses = useMemo(() => {
    return (expenses || []).filter((e) => {
      const d = String(e.expense_date || "").slice(0, 10);
      return d >= rangeStart && d <= rangeEnd;
    });
  }, [expenses, rangeStart, rangeEnd]);

  const totalSales = filteredSales.reduce(
    (sum, s) => sum + Number(s.total_amount || 0),
    0
  );

  const totalExpenses = filteredExpenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  const netProfit = totalSales - totalExpenses;

  const transactions = useMemo(() => {
    const salesRows = filteredSales.map((s) => ({
      key: `sale-${s.sale_id}`,
      type: "Sale",
      date: String(s.sale_datetime || "").slice(0, 10),
      details: `Ref: ${s.payment_method || "Cash"} - ${s.sale_id}`,
      amount: Number(s.total_amount || 0),
      isSale: true,
    }));

    const expenseRows = filteredExpenses.map((e) => ({
      key: `exp-${e.expense_id}`,
      type: "Expense",
      date: String(e.expense_date || "").slice(0, 10),
      details: e.description || "Expense",
      amount: Number(e.amount || 0),
      isSale: false,
    }));

    return [...salesRows, ...expenseRows].sort((a, b) =>
      String(b.date).localeCompare(String(a.date))
    );
  }, [filteredSales, filteredExpenses]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      {/* Header + Period Filter */}
      <div className="card print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-brand-900">Business Reports</h1>
            <p className="text-sm text-brand-600 mt-0.5">
              Generate and view {period === "daily" ? "daily" : period === "weekly" ? "weekly" : "monthly"} summaries
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex bg-brand-50 border border-brand-200 rounded-full p-1">
              {["daily", "weekly", "monthly"].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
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
            <button onClick={handlePrint} className="btn-primary py-2 px-4">
              <Printer size={16} /> Export PDF
            </button>
          </div>
        </div>
        <p className="text-xs text-brand-500 mt-3">
          {rangeStart} to {rangeEnd}
        </p>
      </div>

      {/* Summary Cards — walang box sa icon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-brand-50/60">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">
                Total Sales
              </p>
              <p className="text-2xl font-extrabold text-brand-900 mt-3 tabular-nums">
                ₱{totalSales.toFixed(2)}
              </p>
              <p className="text-xs text-brand-600 mt-1">
                {filteredSales.length} transaction{filteredSales.length === 1 ? "" : "s"} ({periodLabel})
              </p>
            </div>
            <Wallet size={22} className="text-brand-700 shrink-0" />
          </div>
        </div>

        <div className="card bg-brand-800 border-brand-800 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-100 uppercase tracking-wider">
                Total Expenses
              </p>
              <p className="text-2xl font-extrabold text-white mt-3 tabular-nums">
                ₱{totalExpenses.toFixed(2)}
              </p>
              <p className="text-xs text-brand-200 mt-1">
                {filteredExpenses.length} recorded expense{filteredExpenses.length === 1 ? "" : "s"} ({periodLabel})
              </p>
            </div>
            <TrendingDown size={22} className="text-white shrink-0" />
          </div>
        </div>

        <div className="card bg-brand-50/60">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">
                Net Profit
              </p>
              <p className="text-2xl font-extrabold text-brand-900 mt-3 tabular-nums">
                ₱{netProfit.toFixed(2)}
              </p>
              <p className="text-xs text-brand-600 mt-1">
                Sales minus Expenses ({periodLabel})
              </p>
            </div>
            <TrendingUp size={22} className="text-brand-700 shrink-0" />
          </div>
        </div>
      </div>

      {/* Transaction Breakdown */}
      <div className="card !p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-brand-700" />
            <h3 className="text-base font-bold text-brand-900">
              Transaction Breakdown ({periodLabel})
            </h3>
          </div>
          <span className="text-xs font-semibold text-brand-600">
            {transactions.length} record{transactions.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-brand-800 text-white uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Details</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50 bg-white">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-brand-400">
                    No transactions for this {period === "daily" ? "day" : period === "weekly" ? "week" : "month"}.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.key} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-6 py-4 text-brand-600 tabular-nums font-medium">
                      {t.date}
                    </td>
                    <td className="px-6 py-4 font-semibold text-brand-900">
                      {t.type}
                    </td>
                    <td className="px-6 py-4 font-medium text-brand-900">
                      {t.details}
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-bold tabular-nums ${
                        t.isSale ? "text-brand-700" : "text-red-600"
                      }`}
                    >
                      {t.isSale ? "+" : "-"} ₱{t.amount.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}