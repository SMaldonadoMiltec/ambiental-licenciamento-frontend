import type { ReactNode } from "react";

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T, index: number) => ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string | number;
  loading?: boolean;
  emptyMessage?: string;
  emptySubtext?: string;
  searchValue?: string;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => ReactNode;
  actionsLabel?: string;
}
