import { apiClient } from '@/lib/api'

export const uploadService = {
    // Upload file with category
    uploadFile: async (file, category) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('category', category)

        const response = await apiClient.request('/upload-file', {
            method: 'POST',
            body: formData
            // Don't set Content-Type header for FormData - browser will set it automatically with boundary
        })

        // Return the uploaded file URL from the response
        return response.data
    },

    // Upload multiple files
    uploadMultipleFiles: async (files, category) => {
        const uploadPromises = files.map((file) => uploadService.uploadFile(file, category))

        try {
            const results = await Promise.allSettled(uploadPromises)
            const successfulUploads = []
            const failedUploads = []

            results.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    successfulUploads.push({
                        file: files[index],
                        url: result.value,
                        index
                    })
                } else {
                    failedUploads.push({
                        file: files[index],
                        error: result.reason,
                        index
                    })
                }
            })

            return {
                successful: successfulUploads,
                failed: failedUploads,
                totalCount: files.length
            }
        } catch (error) {
            throw new Error('Failed to upload files: ' + error.message)
        }
    }
}
