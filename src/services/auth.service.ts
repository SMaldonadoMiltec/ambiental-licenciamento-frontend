import axios from "axios";
import type { Usuario } from "@stores/auth.store";
import { decodeJwtPayload } from "@utils/jwt";

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:5229/api/v1";

export interface LoginResponse {
  token: string;
  expiration: string;
  name: string;
  email: string;
}

export const authService = {
  login: async (login: string, password: string): Promise<{ token: string; usuario: Usuario }> => {
    const res = await axios.post<LoginResponse>(`${baseURL}/Auth/login`, { login, password });
    const data = res.data;
    const payload = decodeJwtPayload(data.token);
    return {
      token: data.token,
      usuario: {
        id: Number(payload.id),
        nome: ((payload.name as string | undefined) ?? data.name),
        email: ((payload.email as string | undefined) ?? data.email),
        login: (payload.login as string | undefined) ?? '',
      },
    };
  },
};
