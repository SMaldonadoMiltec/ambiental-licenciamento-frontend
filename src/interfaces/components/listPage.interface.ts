import type { ReactNode } from "react";
import type { TableColumn } from "@interfaces/components/table.interface";

export interface ExtraAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger";
}

export interface ListPageProps<T> {
  title: string;
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;

  loading?: boolean;

  totalItems: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;

  searchValue: string;
  onSearchChange: (value: string) => void;
  searchDebounce?: number;

  onNew?: () => void;
  newLabel?: string;
  extraActions?: ExtraAction[];

  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => Promise<void> | void;
  deleteMessage?: (row: T) => ReactNode;

  showInactiveFilter?: boolean;
  showInactive?: boolean;
  onToggleInactive?: (value: boolean) => void;

  canToggleActive?: boolean;
  onToggleActive?: (row: T) => Promise<void> | void;
  isRowBlocked?: (row: T) => boolean;
}
