import { api } from '@services/api'

export const fileService = {
  upload: async (file: File): Promise<string> => {
    const form = new FormData()
    form.append('file', file)
    const res = await api.post<{ id: string }>('/File/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data.id
  },

  getUrl: (id: string): string => {
    const base = import.meta.env.VITE_API_BASE_URL ?? ''
    return `${base}/File/${id}`
  },

  delete: (id: string) => api.delete(`/File/${id}`),
} as const
