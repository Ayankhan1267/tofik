'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

export default function QueryProvider({ children }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000, // 1 minute
                        gcTime: 10 * 60 * 1000, // 10 minutes
                        retry: (failureCount, error) => {
                            // Don't retry on 4xx errors except 408, 429
                            if (error?.status >= 400 && error?.status < 500 && error?.status !== 408 && error?.status !== 429) {
                                return false
                            }
                            return failureCount < 3
                        },
                        refetchOnWindowFocus: false
                    },
                    mutations: {
                        retry: false
                    }
                }
            })
    )

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {/* <ReactQueryDevtools initialIsOpen={false} /> */}
        </QueryClientProvider>
    )
}

