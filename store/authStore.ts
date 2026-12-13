"use client";

import { create } from "zustand";
import { AdminUser } from "@/types/admin";

interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface AdminStore {
  admin: AdminUser | null;
  authChecked: boolean;
  setAdmin: (admin: AdminUser | null) => void;
  setAuthChecked: (checked: boolean) => void;
  toasts: ToastItem[];
  addToast: (type: ToastItem["type"], message: string) => void;
  removeToast: (id: string) => void;
}

export const useAdminStore = create<AdminStore>((set) => ({
  admin: null,
  authChecked: false,
  setAdmin: (admin) => set({ admin }),
  setAuthChecked: (authChecked) => set({ authChecked }),
  toasts: [],
  addToast: (type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type, message }] }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4500);
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
