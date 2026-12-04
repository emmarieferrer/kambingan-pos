import { useData } from "../context/DataContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Banknote, TrendingDown, TrendingUp, AlertTriangle, PackageCheck } from "lucide-react";

export default function Dashboard() {
  const { stats, weeklySales } = useData();

  const cards = [
    { 
      title: "Daily Sales", 
      value: stats.todaySales, 
      icon: <Banknote size={22} />, 
      containerClass: "bg-brand-50 border-brand-100", 
      textColor: "text-brand-800",
      labelColor: "text-brand-600",
      iconClass: "text-brand-600"
    },
    { 
      title: "Total Expenses", 
      value: stats.todayExpenses, 
      icon: <TrendingDown size={22} />, 
      containerClass: "bg-brand-900 border-brand-800 shadow-md", 
      textColor: "text-white",
      labelColor: "text-brand-200",
      iconClass: "text-brand-300"
    },
    { 
      title: "Estimated Profit", 
      value: stats.estimatedProfit, 
      icon: <TrendingUp size={22} />, 
      containerClass: "bg-white border-brand-200", 
      textColor: "text-brand-900",
      labelColor: "text-brand-600",
      iconClass: "text-brand-600"
    },
    { 
      title: "Low Stock Alerts", 
      value: stats.lowStockCount, 
      icon: <AlertTriangle size={22} />, 
      containerClass: "bg-brand-50/50 border-brand-100", 
      textColor: "text-brand-900",
      labelColor: "text-brand-500",
      iconClass: "text-brand-500",
      isCount: true 
    },
  ];

  return (
    <div className="space-y-8 fade-in">
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            className={`rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all duration-300 ${card.containerClass}`}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${card.labelColor}`}>
                  {card.title}
                </p>
                <p className={`text-3xl font-extrabold tracking-tight tabular-nums mt-2 ${card.textColor}`}>
                  {card.isCount 
                    ? card.value 
                    : `₱${Number(card.value || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                </p>
              </div>
              <div className={card.iconClass}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="bg-white rounded-2xl border border-brand-100 shadow-sm p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-brand-900 text-lg">Sales Trend (This Week)</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {/* 👇 DINAGDAGAN NATIN NG MGA PROPS PARA SA TOUCH/HOVER 👇 */}
              <LineChart 
                data={weeklySales} 
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                onMouseMove={(e) => {
                  if (e && e.activeTooltipIndex !== undefined) {
                    // Force tooltip to show on touch move
                  }
                }}
              >
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f0fdf4" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#064e3b', fontSize: 12, fontWeight: 600 }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#064e3b', fontSize: 12, fontWeight: 600 }} 
                  tickFormatter={(val) => `₱${val}`} 
                />
                {/* 👇 ANG MGA BAGONG TOOLTIP PROPS 👇 */}
                <Tooltip 
                  cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #d1fae5', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 600 }}
                  formatter={(value) => [`₱${value}`, "Sales"]}
                  trigger="hover" // 👈 Ito ang nagpapa-hover
                  isAnimationActive={true}
                  wrapperStyle={{ pointerEvents: 'none' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#059669" 
                  strokeWidth={3} 
                  dot={false} 
                  activeDot={{ r: 6, fill: '#059669', stroke: '#fff', strokeWidth: 2 }} 
                  isAnimationActive={true}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-brand-100 shadow-sm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-brand-900 text-lg">Low Stock</h3>
            <span className="bg-brand-100 text-brand-800 border border-brand-200 text-xs font-bold px-2.5 py-1 rounded-md">
              {stats.lowStockCount} items
            </span>
          </div>
          <ul className="space-y-3 mt-2 flex-1 overflow-y-auto pr-2">
            {stats.lowStockItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-6">
                <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mb-3">
                  <PackageCheck size={28} className="text-brand-500" />
                </div>
                <p className="text-sm font-bold text-brand-900">Stock Levels OK</p>
                <p className="text-xs text-brand-500 mt-1">All items are sufficiently stocked.</p>
              </div>
            ) : (
              stats.lowStockItems.map(item => (
                <li key={item.inventory_item_id} className="flex items-center justify-between p-3.5 bg-brand-50 rounded-xl border border-brand-100">
                  <div>
                    <p className="text-sm font-bold text-brand-900">{item.item_name}</p>
                    <p className="text-xs text-brand-600 mt-0.5">Reorder at {item.reorder_level} {item.unit_of_measure}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-brand-800 tabular-nums">{item.quantity_on_hand} {item.unit_of_measure}</p>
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