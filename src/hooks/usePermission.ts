import { usePermissionStore } from "@stores/permission.store";
import { ACTIONS, type PermModule } from "@constants/permissions";
import type { PermissionAction } from "@services/permission.service";

export function usePermission(module: PermModule) {
  const permissions = usePermissionStore((s) => s.permissions);
  const loaded = usePermissionStore((s) => s.loaded);

  const can = (action: PermissionAction): boolean => {
    if (!loaded) return true;
    const actions = permissions[module];
    return Array.isArray(actions) && actions.includes(action);
  };

  return {
    canView: can(ACTIONS.VIEW),
    canInsert: can(ACTIONS.INSERT),
    canUpdate: can(ACTIONS.UPDATE),
    canDelete: can(ACTIONS.DELETE),
    can,
  };
}
