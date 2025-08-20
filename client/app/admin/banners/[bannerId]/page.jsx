'use client'

import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useBanner } from '@/hooks/useBanners'
import {
    ArrowLeft,
    Edit,
    Eye,
    ExternalLink,
    Calendar,
    User,
    Clock,
    Hash,
    Image as ImageIcon
} from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

export default function BannerDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { bannerId } = params

    const { data: banner, isLoading, error } = useBanner(bannerId)

    if (isLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Banner</h3>
                    <p className="text-gray-600 mb-4">{error.message}</p>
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

    if (!banner) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Banner Not Found</h3>
                    <p className="text-gray-600 mb-4">The banner you're looking for doesn't exist</p>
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
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild>
                        <Link
                            href="/admin/banners"
                            className="flex items-center gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Banners
                        </Link>
                    </Button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-gray-900">{banner.title}</h1>
                            <Badge
                                variant={banner.isActive ? "default" : "secondary"}
                                className={banner.isActive
                                    ? "bg-green-100 text-green-700 hover:bg-green-100"
                                    : "bg-gray-100 text-gray-700"
                                }>
                                {banner.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                        </div>
                        <p className="text-gray-600">Banner details and information</p>
                    </div>
                </div>
                <Button
                    asChild
                    className="bg-teal-600 hover:bg-teal-700">
                    <Link
                        href={`/admin/banners/edit/${banner._id}`}
                        className="flex items-center gap-2">
                        <Edit className="w-4 h-4" />
                        Edit Banner
                    </Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Banner Image */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ImageIcon className="w-5 h-5" />
                                Banner Image
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="border rounded-lg overflow-hidden bg-gray-50">
                                    <img
                                        src={banner.image?.url}
                                        alt={banner.image?.altText || banner.title}
                                        className="w-full h-64 object-cover"
                                        onError={(e) => {
                                            e.target.style.display = 'none'
                                        }}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <label className="font-medium text-gray-700">Image URL:</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-gray-600 break-all">{banner.image?.url}</span>
                                            {banner.image?.url && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => window.open(banner.image.url, '_blank')}>
                                                    <ExternalLink className="w-4 h-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                    {banner.image?.altText && (
                                        <div>
                                            <label className="font-medium text-gray-700">Alt Text:</label>
                                            <p className="text-gray-600 mt-1">{banner.image.altText}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="font-medium text-gray-700">Title:</label>
                                <p className="text-gray-900 mt-1 text-lg">{banner.title}</p>
                            </div>
                            {banner.description && (
                                <div>
                                    <label className="font-medium text-gray-700">Description:</label>
                                    <p className="text-gray-600 mt-1 leading-relaxed">{banner.description}</p>
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="font-medium text-gray-700">Display Order:</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="w-4 h-4 text-gray-500" />
                                        <span className="text-gray-900 font-medium">{banner.displayOrder}</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="font-medium text-gray-700">Status:</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Eye className="w-4 h-4 text-gray-500" />
                                        <Badge
                                            variant={banner.isActive ? "default" : "secondary"}
                                            className={banner.isActive
                                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                                : "bg-gray-100 text-gray-700"
                                            }>
                                            {banner.isActive ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Link Information */}
                    {banner.link?.url && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ExternalLink className="w-5 h-5" />
                                    Call-to-Action Link
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="font-medium text-gray-700">Link URL:</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-blue-600 break-all">{banner.link.url}</span>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => window.open(banner.link.url, banner.link.target || '_self')}>
                                            <ExternalLink className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {banner.link.text && (
                                        <div>
                                            <label className="font-medium text-gray-700">Link Text:</label>
                                            <p className="text-gray-600 mt-1">{banner.link.text}</p>
                                        </div>
                                    )}
                                    <div>
                                        <label className="font-medium text-gray-700">Link Target:</label>
                                        <p className="text-gray-600 mt-1">
                                            {banner.link.target === '_blank' ? 'New Window' : 'Same Window'}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Schedule Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                Schedule
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {banner.startDate || banner.endDate ? (
                                <div className="space-y-3">
                                    {banner.startDate && (
                                        <div>
                                            <label className="font-medium text-gray-700">Start Date:</label>
                                            <p className="text-gray-600 mt-1">
                                                {format(new Date(banner.startDate), 'MMM dd, yyyy HH:mm')}
                                            </p>
                                        </div>
                                    )}
                                    {banner.endDate && (
                                        <div>
                                            <label className="font-medium text-gray-700">End Date:</label>
                                            <p className="text-gray-600 mt-1">
                                                {format(new Date(banner.endDate), 'MMM dd, yyyy HH:mm')}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4">No schedule set</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Metadata */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="w-5 h-5" />
                                Metadata
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="font-medium text-gray-700">Created:</label>
                                <p className="text-gray-600 mt-1">
                                    {format(new Date(banner.createdAt), 'MMM dd, yyyy HH:mm')}
                                </p>
                                {banner.createdBy && (
                                    <p className="text-sm text-gray-500 mt-1">
                                        by {banner.createdBy.firstName} {banner.createdBy.lastName}
                                    </p>
                                )}
                            </div>
                            {banner.updatedAt && banner.updatedAt !== banner.createdAt && (
                                <div>
                                    <label className="font-medium text-gray-700">Last Updated:</label>
                                    <p className="text-gray-600 mt-1">
                                        {format(new Date(banner.updatedAt), 'MMM dd, yyyy HH:mm')}
                                    </p>
                                    {banner.updatedBy && (
                                        <p className="text-sm text-gray-500 mt-1">
                                            by {banner.updatedBy.firstName} {banner.updatedBy.lastName}
                                        </p>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button
                                asChild
                                className="w-full bg-teal-600 hover:bg-teal-700">
                                <Link href={`/admin/banners/edit/${banner._id}`}>
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Banner
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                asChild>
                                <Link href="/admin/banners">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to List
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}