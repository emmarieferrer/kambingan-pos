import { useData } from "../context/DataContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { stats, weeklySales } = useData();

  const cards = [
    { title: "Daily Sales", value: stats.todaySales, icon: "💵", color: "text-brand-700", border: "border-brand-500", bg: "bg-brand-50" },
    { title: "Total Expenses", value: stats.todayExpenses, icon: "📉", color: "text-red-600", border: "border-red-500", bg: "bg-red-50" },
    { title: "Estimated Profit", value: stats.estimatedProfit, icon: "📈", color: "text-blue-600", border: "border-blue-500", bg: "bg-blue-50" },
    { title: "Low Stock Alerts", value: stats.lowStockCount, icon: "⚠️", color: "text-yellow-600", border: "border-yellow-500", bg: "bg-yellow-50", isCount: true },
  ];

  return (
    <div className="space-y-8 fade-in">
      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className={`card border-l-4 ${card.border} hover:shadow-md transition-shadow duration-300`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{card.title}</p>
                <p className={`text-3xl font-extrabold mt-3 ${card.color}`}>
                  {card.isCount ? card.value : `₱${card.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center text-2xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CHARTS & LISTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800 text-lg">Sales Trend (This Week)</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklySales} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 500}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 500}} tickFormatter={(val) => `₱${val}`} width={80} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₱${value}`, "Sales"]}
                />
                <Line type="monotone" dataKey="total" stroke="#15803d" strokeWidth={4} dot={{ r: 4, fill: '#15803d', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800 text-lg">Low Stock</h3>
            <span className="bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-2.5 py-1 rounded-md">{stats.lowStockCount} items</span>
          </div>
          <ul className="space-y-3">
            {stats.lowStockItems.length === 0 ? (
              <li className="text-center py-10 text-gray-400 text-sm font-medium">All items are sufficiently stocked 🎉</li>
            ) : (
              stats.lowStockItems.map(item => (
                <li key={item.inventory_item_id} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{item.item_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Reorder at {item.reorder_level} {item.unit_of_measure}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-red-600">{item.quantity_on_hand} {item.unit_of_measure}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}