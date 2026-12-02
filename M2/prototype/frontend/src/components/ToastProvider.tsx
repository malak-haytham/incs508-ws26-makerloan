import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ToastContext } from './ToastContext';

interface Toast {
  id: number;
  message: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const nextId = useRef(0);
  const currentToast = useRef<Toast | null>(null);
  const remainingMs = useRef(5000);
  const startedAt = useRef<number | null>(null);
  const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    const nextToast = { id: ++nextId.current, message };
    remainingMs.current = 5000;
    setHovered(false);
    currentToast.current = nextToast;
    setToast(nextToast);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  useEffect(() => {
    if (!toast || hovered || hidden) return;
    startedAt.current = Date.now();
    timeoutId.current = setTimeout(() => {
      remainingMs.current = 5000;
      startedAt.current = null;
      currentToast.current = null;
      setToast(null);
    }, remainingMs.current);
    return () => {
      if (timeoutId.current) clearTimeout(timeoutId.current);
      timeoutId.current = null;
      if (startedAt.current !== null && currentToast.current?.id === toast.id) {
        remainingMs.current = Math.max(0, remainingMs.current - (Date.now() - startedAt.current));
        startedAt.current = null;
      }
    };
  }, [toast, hovered, hidden]);

  const dismiss = () => {
    remainingMs.current = 5000;
    currentToast.current = null;
    setToast(null);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          className="toast-region"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="toast-message" role="status">
            <span>{toast.message}</span>
            <button className="icon-hit-area" type="button" aria-label="Dismiss notification" onClick={dismiss}>×</button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
