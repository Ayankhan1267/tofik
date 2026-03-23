import { useQuery } from '@tanstack/react-query'
import { skinProfileService } from '../services/skinProfileService'
import { handleApiError } from '../lib/api'

export const skinProfileKeys = {
    root: ['skinProfile'],
    me: () => [...skinProfileKeys.root, 'me']
}

export const useSkinProfile = (options = {}) => {
    const { showErrorToast = true } = options;
    return useQuery({
        queryKey: skinProfileKeys.me(),
        queryFn: async () => {
            try {
                const res = await skinProfileService.getSkinProfile()
                return res?.data
            } catch (err) {
                // Return null on 404 to avoid breaking queries silently if requested without toasts
                if (err.response?.status === 404 && !showErrorToast) {
                    return null;
                }
                if (showErrorToast) {
                    handleApiError(err)
                }
                throw err
            }
        },
        retry: false,
        refetchOnWindowFocus: false,
    })
}
