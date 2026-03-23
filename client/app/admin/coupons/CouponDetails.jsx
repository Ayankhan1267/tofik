'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Calendar, Users, Package, Clock, Tag, Info } from 'lucide-react'

export default function CouponDetails({ coupon }) {
    const getStatusBadge = () => {
        const now = new Date()
        const isExpired = new Date(coupon.expiryDate) <= now

        if (!coupon.isActive) {
            return <Badge variant="secondary">Inactive</Badge>
        }
        if (isExpired) {
            return <Badge variant="destructive">Expired</Badge>
        }
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return <Badge variant="destructive">Limit Reached</Badge>
        }
        return <Badge variant="default">Active</Badge>
    }

    const getDiscountText = () => {
        if (coupon.discountType === 'percentage') {
            return `${coupon.discount}% OFF`
        }
        return `₹${coupon.discount} OFF`
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const formatDateTime = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className="space-y-6">
            {/* Basic Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Tag className="h-5 w-5" />
                        Basic Information
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Coupon Name</p>
                            <p className="text-lg font-semibold">{coupon.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Coupon Code</p>
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">{coupon.code}</code>
                        </div>
                    </div>

                    {coupon.description && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Description</p>
                            <p className="text-sm">{coupon.description}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <div className="mt-1">{getStatusBadge()}</div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Show on Website</p>
                            <div className="mt-1">
                                {coupon.isVisible ? (
                                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Visible</Badge>
                                ) : (
                                    <Badge variant="outline" className="text-gray-400 border-gray-200">Hidden</Badge>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Discount Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Tag className="h-5 w-5" />
                        Discount Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Discount Type</p>
                            <Badge
                                variant="outline"
                                className="mt-1">
                                {coupon.discountType === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                            </Badge>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Discount Amount</p>
                            <p className="text-lg font-semibold text-green-600">{getDiscountText()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Minimum Order Amount</p>
                            <p className="text-lg font-semibold">₹{coupon.minimumAmount}</p>
                        </div>
                    </div>

                    {coupon.maximumDiscount && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Maximum Discount</p>
                            <p className="text-lg font-semibold">₹{coupon.maximumDiscount}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Validity Period */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Validity Period
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Start Date</p>
                            <p className="text-sm">{formatDateTime(coupon.startDate)}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Expiry Date</p>
                            <p className="text-sm">{formatDateTime(coupon.expiryDate)}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Usage Limit</p>
                            <p className="text-sm">{coupon.usageLimit ? coupon.usageLimit : 'Unlimited'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Used Count</p>
                            <p className="text-sm">{coupon.usedCount}</p>
                        </div>
                    </div>

                    {coupon.usageLimit && (
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Remaining Uses</p>
                            <p className="text-sm">{Math.max(0, coupon.usageLimit - coupon.usedCount)}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Product Restrictions */}
            {(coupon.applicableProducts?.length > 0 || coupon.excludedProducts?.length > 0) && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Product Restrictions
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {coupon.applicableProducts?.length > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Applicable Products ({coupon.applicableProducts.length})
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {coupon.applicableProducts.map((product) => (
                                        <Badge
                                            key={product._id}
                                            variant="secondary">
                                            {product.name}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {coupon.excludedProducts?.length > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2">Excluded Products ({coupon.excludedProducts.length})</p>
                                <div className="flex flex-wrap gap-2">
                                    {coupon.excludedProducts.map((product) => (
                                        <Badge
                                            key={product._id}
                                            variant="destructive">
                                            {product.name}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* User Restrictions */}
            {(coupon.userRestrictions?.newUsersOnly || coupon.userRestrictions?.specificUsers?.length > 0) && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            User Restrictions
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {coupon.userRestrictions?.newUsersOnly && (
                            <div className="flex items-center gap-2">
                                <Badge variant="outline">New Users Only</Badge>
                                <p className="text-sm text-muted-foreground">Only users who haven't placed any orders can use this coupon</p>
                            </div>
                        )}

                        {coupon.userRestrictions?.specificUsers?.length > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Specific Users ({coupon.userRestrictions.specificUsers.length})
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {coupon.userRestrictions.specificUsers.map((user) => (
                                        <Badge
                                            key={user._id}
                                            variant="outline">
                                            {user.name} ({user.email})
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Timestamps */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Timestamps
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Created At</p>
                            <p className="text-sm">{formatDateTime(coupon.createdAt)}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Last Updated</p>
                            <p className="text-sm">{formatDateTime(coupon.updatedAt)}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Usage Statistics */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Info className="h-5 w-5" />
                        Usage Statistics
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-blue-600">{coupon.usedCount}</p>
                            <p className="text-sm text-muted-foreground">Times Used</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-green-600">{coupon.usageLimit ? coupon.usageLimit : '∞'}</p>
                            <p className="text-sm text-muted-foreground">Usage Limit</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-purple-600">
                                {coupon.usageLimit ? `${((coupon.usedCount / coupon.usageLimit) * 100).toFixed(1)}%` : 'N/A'}
                            </p>
                            <p className="text-sm text-muted-foreground">Usage Rate</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
