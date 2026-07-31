import { create } from "zustand";
import {
  permissionService,
  type MenuNode,
  type PermissionAction,
  type PermissionsMap,
} from "@services/permission.service";
import { ACTIONS } from "@constants/permissions";

interface PermissionState {
  permissions: PermissionsMap;
  /** Árvore de menu montada dinamicamente a partir da hierarquia configurada em x_mod */
  menu: MenuNode[];
  loading: boolean;
  loaded: boolean;

  /** Carrega as permissões e o menu do usuário — identificado pelo token JWT */
  loadPermissions: () => Promise<void>;

  /** Limpa as permissões e o menu (logout) */
  clearPermissions: () => void;

  /** Verifica se o usuário tem uma ação específica em um módulo */
  can: (module: string, action: PermissionAction) => boolean;

  /** Atalho: verifica se o usuário pode visualizar um módulo */
  canView: (module: string) => boolean;

  /** Atalho: verifica se o usuário pode inserir em um módulo */
  canInsert: (module: string) => boolean;

  /** Atalho: verifica se o usuário pode editar um módulo */
  canUpdate: (module: string) => boolean;

  /** Atalho: verifica se o usuário pode excluir em um módulo */
  canDelete: (module: string) => boolean;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  permissions: {},
  menu: [],
  loading: false,
  loaded: false,

  loadPermissions: async () => {
    set({ loading: true });
    try {
      const { permissions, menu } = await permissionService.getAll();
      set({ permissions, menu, loaded: true });
    } catch {
      set({ permissions: {}, menu: [], loaded: true });
    } finally {
      set({ loading: false });
    }
  },

  clearPermissions: () =>
    set({ permissions: {}, menu: [], loading: false, loaded: false }),

  can: (module, action) => {
    const actions = get().permissions[module];
    return Array.isArray(actions) && actions.includes(action);
  },

  canView: (module) => get().can(module, ACTIONS.VIEW),
  canInsert: (module) => get().can(module, ACTIONS.INSERT),
  canUpdate: (module) => get().can(module, ACTIONS.UPDATE),
  canDelete: (module) => get().can(module, ACTIONS.DELETE),
}));
