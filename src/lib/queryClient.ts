import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: false,           // sem retry em modo demo (evita loops de erro)
      refetchOnWindowFocus: false,
    },
  },
})
