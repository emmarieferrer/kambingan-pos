export default function TopBar({ title }) {
  return (
    <header className="bg-white px-4 md:px-8 py-4 flex justify-between items-center z-10 sticky top-0 border-b border-brand-100 print:hidden">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold text-brand-900 tracking-tight">{title}</h2>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="text-sm font-medium text-brand-500 hidden sm:block">
          {new Date().toLocaleDateString("en-PH", { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>
    </header>
  );
}