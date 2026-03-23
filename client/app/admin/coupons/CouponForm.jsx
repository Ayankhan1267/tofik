'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useCreateCoupon, useUpdateCoupon } from '@/hooks/useAdminCoupons'
import { useProducts } from '@/hooks/useProducts'
import { toast } from 'sonner'
import { X, Search, Plus } from 'lucide-react'

// Form validation schema
const couponSchema = z
    .object({
        name: z.string().min(1, 'Coupon name is required').max(100, 'Name cannot exceed 100 characters'),
        code: z
            .string()
            .min(3, 'Code must be at least 3 characters')
            .max(20, 'Code cannot exceed 20 characters')
            .regex(/^[A-Z0-9_-]+$/, 'Code must contain only uppercase letters, numbers, underscores, and hyphens'),
        discount: z.number().positive('Discount must be positive'),
        discountType: z.enum(['percentage', 'fixed']),
        minimumAmount: z.number().min(0, 'Minimum amount cannot be negative'),
        maximumDiscount: z.union([z.number().positive('Maximum discount must be positive'), z.nan(), z.undefined(), z.null()]).optional(),
        startDate: z.string().min(1, 'Start date is required'),
        expiryDate: z.string().min(1, 'Expiry date is required'),
        usageLimit: z.union([z.number().positive('Usage limit must be positive'), z.nan(), z.undefined(), z.null()]).optional(),
        description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
        isActive: z.boolean().default(true),
        isVisible: z.boolean().default(true),
        applicableProducts: z.array(z.string()).optional(),
        excludedProducts: z.array(z.string()).optional(),
        userRestrictions: z
            .object({
                newUsersOnly: z.boolean().default(false),
                specificUsers: z.array(z.string()).optional()
            })
            .optional()
    })
    .refine(
        (data) => {
            if (data.discountType === 'percentage' && data.discount > 100) {
                return false
            }
            return true
        },
        {
            message: 'Percentage discount cannot exceed 100%',
            path: ['discount']
        }
    )
    .refine(
        (data) => {
            return new Date(data.expiryDate) > new Date(data.startDate)
        },
        {
            message: 'Expiry date must be after start date',
            path: ['expiryDate']
        }
    )

export default function CouponForm({ coupon, onSuccess, mode = 'create' }) {
    const [selectedApplicableProducts, setSelectedApplicableProducts] = useState([])
    const [selectedExcludedProducts, setSelectedExcludedProducts] = useState([])
    const [productSearch, setProductSearch] = useState('')
    const [showProductSelector, setShowProductSelector] = useState(false)
    const [selectorType, setSelectorType] = useState('applicable')

    const createCoupon = useCreateCoupon()
    const updateCoupon = useUpdateCoupon()
    const { data: productsData } = useProducts({ limit: 100 })

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        watch,
        reset
    } = useForm({
        resolver: zodResolver(couponSchema),
        defaultValues: {
            name: '',
            code: '',
            discount: 0,
            discountType: 'percentage',
            minimumAmount: 0,
            startDate: new Date().toISOString().split('T')[0],
            expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            isActive: true,
            isVisible: true,
            userRestrictions: {
                newUsersOnly: false
            }
        }
    })

    const discountType = watch('discountType')
    const discount = watch('discount')

    // Clear maximumDiscount when discount type changes to 'fixed'
    useEffect(() => {
        if (discountType === 'fixed') {
            setValue('maximumDiscount', undefined)
        }
    }, [discountType, setValue])

    useEffect(() => {
        if (coupon && mode === 'edit') {
            const formData = {
                name: coupon.name,
                code: coupon.code,
                discount: coupon.discount,
                discountType: coupon.discountType,
                minimumAmount: coupon.minimumAmount,
                maximumDiscount: coupon.maximumDiscount || null,
                startDate: new Date(coupon.startDate).toISOString().split('T')[0],
                expiryDate: new Date(coupon.expiryDate).toISOString().split('T')[0],
                usageLimit: coupon.usageLimit || null,
                description: coupon.description || '',
                isActive: coupon.isActive,
                isVisible: coupon.isVisible !== undefined ? coupon.isVisible : true,
                userRestrictions: {
                    newUsersOnly: coupon.userRestrictions?.newUsersOnly || false,
                    specificUsers: coupon.userRestrictions?.specificUsers || []
                }
            }

            reset(formData)

            // Explicitly set the discount type to ensure the Select component updates
            setValue('discountType', coupon.discountType)

            setSelectedApplicableProducts(coupon.applicableProducts?.map((p) => p._id || p) || [])
            setSelectedExcludedProducts(coupon.excludedProducts?.map((p) => p._id || p) || [])
        }
    }, [coupon, mode, reset, setValue])

    const onSubmit = async (data) => {
        try {
            // Convert date strings to ISO datetime format for backend validation
            const couponData = {
                ...data,
                startDate: new Date(data.startDate + 'T00:00:00.000Z').toISOString(),
                expiryDate: new Date(data.expiryDate + 'T23:59:59.999Z').toISOString(),
                applicableProducts: selectedApplicableProducts,
                excludedProducts: selectedExcludedProducts
            }

            // Remove maximumDiscount for fixed discount type
            if (data.discountType === 'fixed') {
                delete couponData.maximumDiscount
            }

            // Remove empty/null/NaN values
            Object.keys(couponData).forEach((key) => {
                const value = couponData[key]
                if (value === null || value === undefined || value === '' || (typeof value === 'number' && isNaN(value))) {
                    delete couponData[key]
                }
            })

            if (mode === 'create') {
                await createCoupon.mutateAsync(couponData)
                toast.success('Coupon created')
            } else {
                await updateCoupon.mutateAsync({ id: coupon._id, data: couponData })
                toast.success('Coupon updated')
            }

            onSuccess()
        } catch (error) {
            console.error('Error saving coupon:', error)
        }
    }

    const handleProductSelection = (productId) => {
        if (selectorType === 'applicable') {
            setSelectedApplicableProducts((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
        } else {
            setSelectedExcludedProducts((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
        }
    }

    const removeProduct = (productId, type) => {
        if (type === 'applicable') {
            setSelectedApplicableProducts((prev) => prev.filter((id) => id !== productId))
        } else {
            setSelectedExcludedProducts((prev) => prev.filter((id) => id !== productId))
        }
    }

    const openProductSelector = (type) => {
        setSelectorType(type)
        setShowProductSelector(true)
        setProductSearch('')
    }

    const getProductById = (productId) => {
        return productsData?.data?.products?.find((p) => p._id === productId)
    }

    const filteredProducts = productsData?.data?.products?.filter((product) => product.name.toLowerCase().includes(productSearch.toLowerCase())) || []

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6">
            {/* Basic Information */}
            <Card>
                <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>Enter the basic details of the coupon</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Coupon Name *</Label>
                            <Input
                                id="name"
                                {...register('name')}
                                placeholder="e.g., Summer Sale 20% Off"
                            />
                            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="code">Coupon Code *</Label>
                            <Input
                                id="code"
                                {...register('code', {
                                    onChange: (e) => {
                                        // Convert to uppercase and filter allowed characters
                                        const value = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '')
                                        setValue('code', value)
                                    }
                                })}
                                placeholder="e.g., SUMMER20"
                                className="font-mono uppercase"
                            />
                            {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
                            <p className="text-xs text-muted-foreground">Only uppercase letters, numbers, underscores, and hyphens are allowed</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            {...register('description')}
                            placeholder="Brief description of the coupon offer"
                            rows={3}
                        />
                        {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
                    </div>
                </CardContent>
            </Card>

            {/* Discount Settings */}
            <Card>
                <CardHeader>
                    <CardTitle>Discount Settings</CardTitle>
                    <CardDescription>Configure the discount amount and type</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="discountType">Discount Type *</Label>
                            <Select
                                value={discountType}
                                onValueChange={(value) => setValue('discountType', value)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                                    <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.discountType && <p className="text-sm text-red-500">{errors.discountType.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="discount">Discount Amount *</Label>
                            <Input
                                id="discount"
                                type="number"
                                {...register('discount', { valueAsNumber: true })}
                                placeholder={discountType === 'percentage' ? '20' : '100'}
                                min="0"
                                max={discountType === 'percentage' ? '100' : undefined}
                            />
                            {errors.discount && <p className="text-sm text-red-500">{errors.discount.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="minimumAmount">Minimum Order Amount (₹)</Label>
                            <Input
                                id="minimumAmount"
                                type="number"
                                {...register('minimumAmount', { valueAsNumber: true })}
                                placeholder="0"
                                min="0"
                            />
                            {errors.minimumAmount && <p className="text-sm text-red-500">{errors.minimumAmount.message}</p>}
                        </div>
                    </div>

                    {discountType === 'percentage' && (
                        <div className="space-y-2">
                            <Label htmlFor="maximumDiscount">Maximum Discount (₹)</Label>
                            <Input
                                id="maximumDiscount"
                                type="number"
                                {...register('maximumDiscount', {
                                    valueAsNumber: true,
                                    setValueAs: (value) => (value === '' ? undefined : Number(value))
                                })}
                                placeholder="e.g., 200"
                                min="0"
                            />
                            {errors.maximumDiscount && <p className="text-sm text-red-500">{errors.maximumDiscount.message}</p>}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Validity Period */}
            <Card>
                <CardHeader>
                    <CardTitle>Validity Period</CardTitle>
                    <CardDescription>Set when the coupon will be active</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate">Start Date *</Label>
                            <Input
                                id="startDate"
                                type="date"
                                {...register('startDate')}
                            />
                            {errors.startDate && <p className="text-sm text-red-500">{errors.startDate.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="expiryDate">Expiry Date *</Label>
                            <Input
                                id="expiryDate"
                                type="date"
                                {...register('expiryDate')}
                            />
                            {errors.expiryDate && <p className="text-sm text-red-500">{errors.expiryDate.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="usageLimit">Usage Limit</Label>
                            <Input
                                id="usageLimit"
                                type="number"
                                {...register('usageLimit', {
                                    valueAsNumber: true,
                                    setValueAs: (value) => (value === '' ? undefined : Number(value))
                                })}
                                placeholder="Unlimited"
                                min="1"
                            />
                            {errors.usageLimit && <p className="text-sm text-red-500">{errors.usageLimit.message}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Product Restrictions */}
            <Card>
                <CardHeader>
                    <CardTitle>Product Restrictions</CardTitle>
                    <CardDescription>Limit which products this coupon applies to</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Applicable Products */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label>Applicable Products</Label>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => openProductSelector('applicable')}>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Products
                            </Button>
                        </div>
                        {selectedApplicableProducts.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {selectedApplicableProducts.map((productId) => {
                                    const product = getProductById(productId)
                                    return (
                                        <Badge
                                            key={productId}
                                            variant="secondary"
                                            className="flex items-center gap-1">
                                            {product?.name || 'Unknown Product'}
                                            <button
                                                type="button"
                                                onClick={() => removeProduct(productId, 'applicable')}
                                                className="ml-1 hover:text-red-500">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">No products selected (applies to all products)</p>
                        )}
                    </div>

                    <Separator />

                    {/* Excluded Products */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label>Excluded Products</Label>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => openProductSelector('excluded')}>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Products
                            </Button>
                        </div>
                        {selectedExcludedProducts.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {selectedExcludedProducts.map((productId) => {
                                    const product = getProductById(productId)
                                    return (
                                        <Badge
                                            key={productId}
                                            variant="destructive"
                                            className="flex items-center gap-1 ">
                                            {product?.name || 'Unknown Product'}
                                            <button
                                                type="button"
                                                onClick={() => removeProduct(productId, 'excluded')}
                                                className="ml-1 hover:text-red-500">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">No products excluded</p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* User Restrictions */}
            <Card>
                <CardHeader>
                    <CardTitle>User Restrictions</CardTitle>
                    <CardDescription>Limit who can use this coupon</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <Switch
                            id="newUsersOnly"
                            checked={watch('userRestrictions.newUsersOnly')}
                            onCheckedChange={(checked) => setValue('userRestrictions.newUsersOnly', checked)}
                        />
                        <Label htmlFor="newUsersOnly">New Users Only</Label>
                    </div>
                    <p className="text-sm text-muted-foreground">When enabled, only users who haven't placed any orders can use this coupon</p>
                </CardContent>
            </Card>

            {/* Status & Visibility */}
            <Card>
                <CardHeader>
                    <CardTitle>Status & Visibility</CardTitle>
                    <CardDescription>Control coupon activation and website visibility</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <Switch
                            id="isActive"
                            checked={watch('isActive')}
                            onCheckedChange={(checked) => setValue('isActive', checked)}
                        />
                        <Label htmlFor="isActive">Active</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Switch
                            id="isVisible"
                            checked={watch('isVisible')}
                            onCheckedChange={(checked) => setValue('isVisible', checked)}
                        />
                        <Label htmlFor="isVisible">Show on Website</Label>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        If "Show on Website" is off, the coupon can still be used if the customer knows the code, but it won't be listed in available offers.
                    </p>
                </CardContent>
            </Card>

            {/* Form Actions */}
            <div className="flex justify-end gap-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onSuccess}>
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Coupon' : 'Update Coupon'}
                </Button>
            </div>

            {/* Product Selector Modal */}
            {showProductSelector && (
                <div className="fixed inset-0 bg-accent-foreground bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Select {selectorType === 'applicable' ? 'Applicable' : 'Excluded'} Products</h3>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowProductSelector(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search products..."
                                    value={productSearch}
                                    onChange={(e) => setProductSearch(e.target.value)}
                                    className="pl-10"
                                />
                            </div>

                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {filteredProducts.map((product) => {
                                    const isSelected =
                                        selectorType === 'applicable'
                                            ? selectedApplicableProducts.includes(product._id)
                                            : selectedExcludedProducts.includes(product._id)

                                    return (
                                        <div
                                            key={product._id}
                                            className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                                                isSelected ? 'bg-blue-50 border-blue-200' : ''
                                            }`}
                                            onClick={() => handleProductSelection(product._id)}>
                                            <div>
                                                <p className="font-medium">{product.name}</p>
                                                <p className="text-sm text-muted-foreground">₹{product.currentPrice || product.basePrice}</p>
                                            </div>
                                            <div className="flex items-center gap-2">{isSelected && <Badge variant="default">Selected</Badge>}</div>
                                        </div>
                                    )
                                })}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowProductSelector(false)}>
                                    Done
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </form>
    )
}
