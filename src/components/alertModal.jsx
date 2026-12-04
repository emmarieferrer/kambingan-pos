import { CheckCircle2, AlertTriangle } from "lucide-react";

export default function AlertModal({ isOpen, title, message, type = "success", onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-brand-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6 text-center fade-in">
        <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-4 ${type === 'success' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {type === 'success' ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <button onClick={onClose} className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-lg transition-colors">
          Close
        </button>
      </div>
    </div>
  );
}