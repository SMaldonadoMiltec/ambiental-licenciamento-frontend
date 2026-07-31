import { api } from "@services/api";
import { ACTIONS } from "@constants/permissions";

export type PermissionAction = (typeof ACTIONS)[keyof typeof ACTIONS];
export type PermissionsMap = Record<string, PermissionAction[]>;

export interface MenuNode {
  id: number;
  name: string;
  path: string | null;
  children: MenuNode[];
}

export interface PermissionsResponse {
  permissions: PermissionsMap;
  menu: MenuNode[];
}

export const permissionService = {
  getAll: () =>
    api.get<PermissionsResponse>("/Permission").then((res) => res.data),
} as const;
