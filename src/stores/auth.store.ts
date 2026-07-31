import { create } from "zustand";
import { persist } from "zustand/middleware";
import { usePermissionStore } from "@stores/permission.store";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  login: string;
}

interface AuthState {
  token: string | null;
  usuario: Usuario | null;
  isAuthenticated: boolean;
  login: (token: string, usuario: Usuario) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      usuario: null,
      isAuthenticated: false,

      login: (token, usuario) => set({ token, usuario, isAuthenticated: true }),

      logout: () => {
        usePermissionStore.getState().clearPermissions();
        set({ token: null, usuario: null, isAuthenticated: false });
        window.localStorage.removeItem("auth");
        window.sessionStorage.clear();
      },
    }),
    {
      name: "auth",
      partialize: (state) => ({
        token: state.token,
        usuario: state.usuario,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

window.addEventListener("storage", (event) => {
  if (event.key === "auth" && !event.newValue) {
    usePermissionStore.getState().clearPermissions();
    useAuthStore.setState({ token: null, usuario: null, isAuthenticated: false });
    window.location.href = import.meta.env.VITE_PORTAL_URL;
  }
});
