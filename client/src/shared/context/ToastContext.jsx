import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toast, setToast] = useState(null);
    const timeoutRef = useRef(null);

    const showToast = useCallback((message, type = 'success') => {
        clearTimeout(timeoutRef.current);
        setToast({ message, type });
        timeoutRef.current = setTimeout(() => setToast(null), 3000);
    }, []);

    const dismiss = () => {
        clearTimeout(timeoutRef.current);
        setToast(null);
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {toast &&
                createPortal(
                    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4">
                        <div
                            className={`${toast.type === 'error' ? 'glass-alert-error' : 'glass-alert-success'} !mb-0 flex items-center justify-between gap-3 shadow-lg`}
                        >
                            <span className="text-sm">{toast.message}</span>
                            <button
                                type="button"
                                onClick={dismiss}
                                aria-label="Dismiss"
                                className="shrink-0 opacity-70 hover:opacity-100 transition-opacity"
                            >
                                ✕
                            </button>
                        </div>
                    </div>,
                    document.body
                )}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return ctx;
}
