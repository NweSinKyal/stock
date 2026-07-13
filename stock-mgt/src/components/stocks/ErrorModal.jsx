import { AlertCircle, X } from "lucide-react";

export function ErrorModal({ isOpen, message, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed top-4 right-4 z-[9999] max-w-sm w-full animate-in slide-in-from-top-4 duration-300">
      <div className="bg-red-50 rounded-xl border border-red-200/50 p-4 relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-gray-600"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-start gap-3 pl-2">
          <AlertCircle className="w-7 h-7 text-red-600 shrink-0" />
          <p className="text-sm text-red-600 font-medium leading-relaxed">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
