import { useMutation } from '@tanstack/react-query'
import { uploadService } from '@/services/uploadService'
import { handleApiError } from '@/lib/api'
import { toast } from 'sonner'

// Upload single file
export const useUploadFile = () => {
    return useMutation({
        mutationFn: ({ file, category }) => uploadService.uploadFile(file, category),
        onSuccess: (data) => {
            toast.success('File uploaded')
            return data
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Upload file error:', error)
        }
    })
}

// Upload multiple files
export const useUploadMultipleFiles = () => {
    return useMutation({
        mutationFn: ({ files, category }) => uploadService.uploadMultipleFiles(files, category),
        onSuccess: (data) => {
            const { successful, failed, totalCount } = data
            if (failed.length === 0) {
                toast.success('Files uploaded')
            } else if (successful.length > 0) {
                toast.success('Some files uploaded')
                toast.error('Some files failed')
            } else {
                toast.error('Upload failed')
            }
            return data
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Upload multiple files error:', error)
        }
    })
}
