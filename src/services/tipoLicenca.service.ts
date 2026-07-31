import { api } from "@services/api";

export interface TipoLicencaOption {
  id: number;
  name: string;
  acronym: string | null;
}

export const tipoLicencaService = {
  list: () =>
    api.get<TipoLicencaOption[]>("/TipoLicenca").then((res) => res.data),
} as const;
