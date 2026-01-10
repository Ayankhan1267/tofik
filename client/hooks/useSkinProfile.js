import { useQuery } from '@tanstack/react-query'
import { skinProfileService } from '../services/skinProfileService'
import { handleApiError } from '../lib/api'

export const skinProfileKeys = {
    root: ['skinProfile'],
    me: () => [...skinProfileKeys.root, 'me']
}

export const useSkinProfile = () => {
    return useQuery({
        queryKey: skinProfileKeys.me(),
        queryFn: async () => {
            try {
                const res = await skinProfileService.getSkinProfile()
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        retry: false,
        refetchOnWindowFocus: false,
    })
}
