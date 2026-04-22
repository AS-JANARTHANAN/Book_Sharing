import { useState, useCallback } from 'react';

let toastId = 0;

// Singleton toast state outside React for global use
let globalToasts = [];
let globalSetToasts = null;

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  if (!globalSetToasts) {
    globalSetToasts = setToasts;
  }

  const addToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = ++toastId;
    const toast = { id, message, type };
    setToasts(prev => [...prev, toast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
};

export default useToast;
