"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";

// Toast Types
export const TOAST_TYPES = {
  success: "success",
  error: "error",
  info: "info",
  warning: "warning",
} as const;

export type ToastType = keyof typeof TOAST_TYPES;

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  title?: string;
  duration: number;
  isVisible?: boolean;
  isRemoving?: boolean;
}

interface ToastContextType {
  addToast: (
    message: string,
    options?: Partial<Omit<ToastItem, "id" | "message">>
  ) => number;
  removeToast: (id: number) => void;
  removeAllToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// Individual Toast Component
const Toast: React.FC<{ toast: ToastItem; onRemove: (id: number) => void }> = ({
  toast,
  onRemove,
}) => {
  const [progress, setProgress] = useState(100);

  const icons: Record<ToastType, React.FC<{ className?: string }>> = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    warning: AlertTriangle,
  };

  const styles: Record<
    ToastType,
    { bg: string; border: string; text: string; icon: string; progress: string }
  > = {
    success: {
      bg: "bg-gradient-to-r from-emerald-50 to-green-50",
      border: "border-emerald-200",
      text: "text-emerald-900",
      icon: "text-emerald-500",
      progress: "bg-gradient-to-r from-emerald-400 to-green-500",
    },
    error: {
      bg: "bg-gradient-to-r from-red-50 to-rose-50",
      border: "border-red-200",
      text: "text-red-900",
      icon: "text-red-500",
      progress: "bg-gradient-to-r from-red-400 to-rose-500",
    },
    info: {
      bg: "bg-gradient-to-r from-blue-50 to-cyan-50",
      border: "border-blue-200",
      text: "text-blue-900",
      icon: "text-blue-500",
      progress: "bg-gradient-to-r from-blue-400 to-cyan-500",
    },
    warning: {
      bg: "bg-gradient-to-r from-amber-50 to-yellow-50",
      border: "border-amber-200",
      text: "text-amber-900",
      icon: "text-amber-500",
      progress: "bg-gradient-to-r from-amber-400 to-yellow-500",
    },
  };

  const Icon = icons[toast.type];
  const style = styles[toast.type];

  useEffect(() => {
    if (toast.duration > 0) {
      const timer = setTimeout(() => onRemove(toast.id), toast.duration);

      // Progress bar animation
      const interval = setInterval(() => {
        setProgress((prev) => {
          const decrement = 100 / (toast.duration / 100);
          return Math.max(0, prev - decrement);
        });
      }, 100);

      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [toast.id, toast.duration, onRemove]);

  return (
    <div
      className={`
        relative max-w-sm w-full ${style.bg} ${style.border} border 
        rounded-xl shadow-lg backdrop-blur-sm overflow-hidden
        transform transition-all duration-300 ease-out
        ${
          toast.isVisible
            ? "translate-x-0 opacity-100 scale-100"
            : "translate-x-full opacity-0 scale-95"
        }
        ${toast.isRemoving ? "translate-x-full opacity-0 scale-95" : ""}
       
      `}
    >
      {/* Progress bar */}
      {toast.duration > 0 && (
        <div className="absolute bottom-0 left-0 h-1 bg-black/10 w-full">
          <div
            className={`h-full ${style.progress} transition-all duration-100 ease-linear`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Main content */}
      <div className="p-4">
        <div className="flex items-start">
          {/* Icon */}
          <div className="flex-shrink-0 mr-3">
            <div
              className={`
              w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm border border-white/20
              flex items-center justify-center shadow-sm
            `}
            >
              <Icon className={`w-4 h-4 ${style.icon}`} />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 mr-3">
            {toast.title && (
              <p
                className={`text-sm font-semibold ${style.text} mb-1 leading-tight`}
              >
                {toast.title}
              </p>
            )}
            <p className={`text-sm ${style.text} leading-relaxed opacity-90`}>
              {toast.message}
            </p>
          </div>

          {/* Close button */}
          <button
            onClick={() => onRemove(toast.id)}
            className={`
              flex-shrink-0 w-8 h-8 rounded-full bg-white/60 backdrop-blur-sm
              border border-white/20 flex items-center justify-center
              hover:bg-white/80 hover:scale-105 active:scale-95
              transition-all duration-200 ease-out group
            `}
          >
            <X className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Toast Container
const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onRemove: (id: number) => void;
}> = ({ toasts, onRemove }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 pointer-events-none">
      <div className="space-y-3 pointer-events-auto max-h-screen overflow-hidden">
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            className="animate-in slide-in-from-right duration-300"
            style={{
              animationDelay: `${index * 100}ms`,
              animationFillMode: "both",
            }}
          >
            <Toast toast={toast} onRemove={onRemove} />
          </div>
        ))}
      </div>
    </div>
  );
};

// Provider
export const ToastProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast: ToastContextType["addToast"] = (message, options = {}) => {
    const id = Date.now() + Math.random();
    const toast: ToastItem = {
      id,
      message,
      type: options.type || "info",
      title: options.title,
      duration: options.duration ?? 1000,
      isVisible: false,
      isRemoving: false,
    };

    setToasts((prev) => [...prev, toast]);

    // Trigger animation
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isVisible: true } : t))
      );
    }, 50);

    return id;
  };

  const removeToast: ToastContextType["removeToast"] = (id) => {
    // Start removal animation
    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, isRemoving: true } : toast
      )
    );

    // Actually remove after animation
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 300);
  };

  const removeAllToasts: ToastContextType["removeAllToasts"] = () => {
    // Start removal animation for all
    setToasts((prev) => prev.map((toast) => ({ ...toast, isRemoving: true })));

    // Actually remove all after animation
    setTimeout(() => {
      setToasts([]);
    }, 300);
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast, removeAllToasts }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

// Hook
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");

  const { addToast, removeToast, removeAllToasts } = context;

  return {
    success: (msg: string, opt = {}) =>
      addToast(msg, { ...opt, type: "success" }),
    error: (msg: string, opt = {}) => addToast(msg, { ...opt, type: "error" }),
    info: (msg: string, opt = {}) => addToast(msg, { ...opt, type: "info" }),
    warning: (msg: string, opt = {}) =>
      addToast(msg, { ...opt, type: "warning" }),
    custom: (msg: string, opt = {}) => addToast(msg, opt),
    dismiss: (id: number) => removeToast(id),
    dismissAll: () => removeAllToasts(),
  };
};
