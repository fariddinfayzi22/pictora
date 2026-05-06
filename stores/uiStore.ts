import { create } from 'zustand';

interface UIState {
  activeModal: string | null;
  toasts: Toast[];
  isOffline: boolean;
  openModal: (modal: string) => void;
  closeModal: () => void;
  showToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  setOffline: (offline: boolean) => void;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

let toastIdCounter = 0;

export const useUIStore = create<UIState>((set) => ({
  activeModal: null,
  toasts: [],
  isOffline: false,
  openModal: (modal) => set({ activeModal: modal }),
  closeModal: () => set({ activeModal: null }),
  showToast: (toast) => {
    const id = `toast-${++toastIdCounter}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  setOffline: (isOffline) => set({ isOffline }),
}));
