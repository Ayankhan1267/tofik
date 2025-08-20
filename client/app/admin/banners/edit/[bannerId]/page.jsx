'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useBanner, useUpdateBanner } from '@/hooks/useBanners'
import { ArrowLeft, Upload, Eye, Save } from 'lucide-react'
import Link from 'next/link'

export default function EditBannerPage() {
    const params = useParams()
    const router = useRouter()
    const { bannerId } = params

    const { data: banner, isLoading: bannerLoading, error: bannerError } = useBanner(bannerId)
    const updateBannerMutation = useUpdateBanner()

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        image: {
            url: '',
            altText: ''
        },
        link: {
            url: '',
            text: '',
            target: '_self'
        },
        isActive: false,
        displayOrder: 0,
        startDate: '',
        endDate: ''
    })

    const [errors, setErrors] = useState({})
    const [isInitialized, setIsInitialized] = useState(false)

    // Initialize form with banner data
    useEffect(() => {
        if (banner && !isInitialized) {
            const formatDateTimeLocal = (dateString) => {
                if (!dateString) return ''
                const date = new Date(dateString)
                return date.toISOString().slice(0, 16)
            }

            setFormData({
                title: banner.title || '',
                description: banner.description || '',
                image: {
                    url: banner.image?.url || '',
                    altText: banner.image?.altText || ''
                },
                link: {
                    url: banner.link?.url || '',
                    text: banner.link?.text || '',
                    target: banner.link?.target || '_self'
                },
                isActive: banner.isActive || false,
                displayOrder: banner.displayOrder || 0,
                startDate: formatDateTimeLocal(banner.startDate),
                endDate: formatDateTimeLocal(banner.endDate)
            })
            setIsInitialized(true)
        }
    }, [banner, isInitialized])

    const handleInputChange = (field, value) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.')
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }))
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }))
        }

        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: undefined
            }))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!formData.title.trim()) {
            newErrors.title = 'Title is required'
        }

        if (!formData.image.url.trim()) {
            newErrors['image.url'] = 'Image URL is required'
        } else {
            try {
                new URL(formData.image.url)
            } catch {
                newErrors['image.url'] = 'Please enter a valid URL'
            }
        }

        if (formData.link.url && formData.link.url.trim()) {
            try {
                new URL(formData.link.url)
            } catch {
                newErrors['link.url'] = 'Please enter a valid URL'
            }
        }

        if (formData.startDate && formData.endDate) {
            if (new Date(formData.startDate) >= new Date(formData.endDate)) {
                newErrors.endDate = 'End date must be after start date'
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        if (!validateForm()) return

        // Clean up the form data
        const submitData = {
            ...formData,
            displayOrder: parseInt(formData.displayOrder) || 0,
            startDate: formData.startDate || undefined,
            endDate: formData.endDate || undefined
        }

        // Remove empty link fields
        if (!submitData.link.url.trim()) {
            delete submitData.link
        }

        updateBannerMutation.mutate(
            { id: bannerId, data: submitData },
            {
                onSuccess: () => {
                    router.push(`/admin/banners/${bannerId}`)
                }
            }
        )
    }

    if (bannerLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    if (bannerError || !banner) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {bannerError ? 'Error Loading Banner' : 'Banner Not Found'}
                    </h3>
                    <p className="text-gray-600 mb-4">
                        {bannerError?.message || "The banner you're looking for doesn't exist"}
                    </p>
                    <Button
                        variant="outline"
                        onClick={() => router.push('/admin/banners')}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Banners
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="sm"
                    asChild>
                    <Link
                        href={`/admin/banners/${bannerId}`}
                        className="flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Banner
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Edit Banner</h1>
                    <p className="text-gray-600 mt-2">Update banner information and settings</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Basic Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Basic Information</CardTitle>
                                <CardDescription>Update the banner details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title *</Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) => handleInputChange('title', e.target.value)}
                                        placeholder="Enter banner title"
                                        maxLength={100}
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-red-600">{errors.title}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => handleInputChange('description', e.target.value)}
                                        placeholder="Enter banner description (optional)"
                                        rows={3}
                                        maxLength={500}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Image */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Banner Image</CardTitle>
                                <CardDescription>Update the banner image</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="imageUrl">Image URL *</Label>
                                    <Input
                                        id="imageUrl"
                                        value={formData.image.url}
                                        onChange={(e) => handleInputChange('image.url', e.target.value)}
                                        placeholder="https://example.com/banner-image.jpg"
                                        type="url"
                                    />
                                    {errors['image.url'] && (
                                        <p className="text-sm text-red-600">{errors['image.url']}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="altText">Alt Text</Label>
                                    <Input
                                        id="altText"
                                        value={formData.image.altText}
                                        onChange={(e) => handleInputChange('image.altText', e.target.value)}
                                        placeholder="Describe the image for accessibility"
                                    />
                                </div>

                                {/* Image Preview */}
                                {formData.image.url && (
                                    <div className="space-y-2">
                                        <Label>Preview</Label>
                                        <div className="border rounded-lg p-4 bg-gray-50">
                                            <img
                                                src={formData.image.url}
                                                alt={formData.image.altText || formData.title}
                                                className="w-full max-w-md h-32 object-cover rounded-lg"
                                                onError={(e) => {
                                                    e.target.style.display = 'none'
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Link */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Call-to-Action Link</CardTitle>
                                <CardDescription>Update the link where users will be redirected (optional)</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="linkUrl">Link URL</Label>
                                    <Input
                                        id="linkUrl"
                                        value={formData.link.url}
                                        onChange={(e) => handleInputChange('link.url', e.target.value)}
                                        placeholder="https://example.com/products"
                                        type="url"
                                    />
                                    {errors['link.url'] && (
                                        <p className="text-sm text-red-600">{errors['link.url']}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="linkText">Link Text</Label>
                                        <Input
                                            id="linkText"
                                            value={formData.link.text}
                                            onChange={(e) => handleInputChange('link.text', e.target.value)}
                                            placeholder="Shop Now"
                                            maxLength={50}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="linkTarget">Link Target</Label>
                                        <Select
                                            value={formData.link.target}
                                            onValueChange={(value) => handleInputChange('link.target', value)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="_self">Same Window</SelectItem>
                                                <SelectItem value="_blank">New Window</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Settings */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Settings</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <Label>Active Status</Label>
                                        <p className="text-sm text-gray-600">
                                            {formData.isActive ? 'Banner will be visible' : 'Banner will be hidden'}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={formData.isActive}
                                        onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="displayOrder">Display Order</Label>
                                    <Input
                                        id="displayOrder"
                                        type="number"
                                        value={formData.displayOrder}
                                        onChange={(e) => handleInputChange('displayOrder', e.target.value)}
                                        placeholder="0"
                                        min="0"
                                    />
                                    <p className="text-sm text-gray-600">Lower numbers appear first</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Schedule */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Schedule</CardTitle>
                                <CardDescription>Update when this banner should be shown (optional)</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="startDate">Start Date</Label>
                                    <Input
                                        id="startDate"
                                        type="datetime-local"
                                        value={formData.startDate}
                                        onChange={(e) => handleInputChange('startDate', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="endDate">End Date</Label>
                                    <Input
                                        id="endDate"
                                        type="datetime-local"
                                        value={formData.endDate}
                                        onChange={(e) => handleInputChange('endDate', e.target.value)}
                                    />
                                    {errors.endDate && (
                                        <p className="text-sm text-red-600">{errors.endDate}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardContent className="pt-6">
                                <div className="space-y-3">
                                    <Button
                                        type="submit"
                                        className="w-full bg-teal-600 hover:bg-teal-700"
                                        disabled={updateBannerMutation.isPending}>
                                        <Save className="w-4 h-4 mr-2" />
                                        {updateBannerMutation.isPending ? 'Updating...' : 'Update Banner'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full"
                                        asChild>
                                        <Link href={`/admin/banners/${bannerId}`}>
                                            <Eye className="w-4 h-4 mr-2" />
                                            View Banner
                                        </Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="w-full"
                                        asChild>
                                        <Link href="/admin/banners">Cancel</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </div>
    )
}