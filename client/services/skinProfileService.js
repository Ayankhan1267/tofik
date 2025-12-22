import { apiClient } from '../lib/api'

export const skinProfileService = {
    getSkinProfile: async () => {
        return apiClient.get('/skin-profile')
    }
}
