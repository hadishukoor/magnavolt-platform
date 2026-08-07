import { useToastStore } from '../../store/useToastStore';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col space-y-2 max-w-sm w-full">
      {toasts.map((toast) => {
        const getIcon = () => {
          switch (toast.type) {
            case 'success':
              return <CheckCircle className="h-5 w-5 text-emerald-600" />;
            case 'error':
              return <AlertCircle className="h-5 w-5 text-red-600" />;
            case 'warning':
              return <AlertTriangle className="h-5 w-5 text-amber-600" />;
            case 'info':
              return <Info className="h-5 w-5 text-blue-600" />;
          }
        };

        const getBorderColor = () => {
          switch (toast.type) {
            case 'success':
              return 'border-emerald-200 bg-emerald-50';
            case 'error':
              return 'border-red-200 bg-red-50';
            case 'warning':
              return 'border-amber-200 bg-amber-50';
            case 'info':
              return 'border-blue-200 bg-blue-50';
          }
        };

        return (
          <div
            key={toast.id}
            className={`flex items-start p-4 rounded-lg border shadow-md transition-all animate-in slide-in-from-right duration-200 ${getBorderColor()}`}
          >
            <div className="flex-shrink-0 mr-3 mt-0.5">{getIcon()}</div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-slate-900">{toast.title}</h4>
              {toast.description && <p className="text-xs text-slate-700 mt-1">{toast.description}</p>}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-3 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
