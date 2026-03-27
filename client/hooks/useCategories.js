import { useQuery } from '@tanstack/react-query'
import { categoryService } from '@/services/categoryService'

export const useCategories = () => {
    return useQuery({
        queryKey: ['categories', 'active'],
        queryFn: categoryService.getCategories,
        select: (data) => data?.data,
        staleTime: 10 * 60 * 1000,
        retry: false,
    })
}
