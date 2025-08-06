'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
    productSchema,
    EProductCategory,
    ESkinType,
    ESkinConcerns,
    ESubscriptionInterval,
    EProductBadge,
    EProductStatus
} from '@/lib/validators/product-validator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, X, Plus, ArrowLeft, ImageIcon, Save, Eye, Loader2, AlertCircle } from 'lucide-react'

// Error component for consistent error display
const FieldError = ({ error }) => {
    if (!error) return null
    return (
        <div className="flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3 text-red-500" />
            <p className="text-xs text-red-600">{error.message}</p>
        </div>
    )
}
import Link from 'next/link'
import { toast } from 'sonner'
import { useAdminProduct, useUpdateProduct, useAdminProducts } from '@/hooks/useAdminProducts'
import { useUploadMultipleFiles } from '@/hooks/useUpload'

export default function EditProductPage() {
    const router = useRouter()
    const { id: productId } = useParams()

    // Data fetching and mutations
    const { data: productData, isLoading: isLoadingProduct, isError, error: productError } = useAdminProduct(productId)
    const updateProductMutation = useUpdateProduct()
    const uploadFilesMutation = useUploadMultipleFiles()
    const { data: allProductsData } = useAdminProducts({ limit: 100 }) // Fetch all products for selection

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        watch,
        getValues,
        reset
    } = useForm({
        resolver: zodResolver(productSchema),
        mode: 'onTouched'
    })

    const [images, setImages] = useState([])

    // Pre-fill form with product data
    useEffect(() => {
        if (productData?.data) {
            const product = productData.data
            reset({
                name: product.name,
                slug: product.slug,
                description: {
                    short: product.description.short,
                    long: product.description.long
                },
                category: product.category,
                subcategory: product.subcategory,
                skinType: product.skinType,
                keyBenefits: product.keyBenefits,
                skinConcerns: product.skinConcerns,
                images: product.images, // Will be updated with local state
                variants: product.variants.map((v) => ({
                    ...v,
                    price: {
                        original: v.price.original?.toString() || '0',
                        discounted: v.price.discounted?.toString() || '0',
                        currency: v.price.currency || 'INR'
                    },
                    stock: v.stock?.toString() || '0',
                    weight: v.weight?.toString() || '0'
                })),
                discountPercentage: product.discountPercentage?.toString() || '0',
                subscription: {
                    available: product.subscription.available,
                    discount: product.subscription.discount?.toString() || '10',
                    intervals: product.subscription.intervals
                },
                attributes: product.attributes,
                ingredients: product.ingredients,
                keyIngredients: product.keyIngredients,
                howToUse: product.howToUse,
                faqs: product.faqs,
                status: product.status,
                badges: product.badges,
                shipping: {
                    freeShippingThreshold: product.shipping.freeShippingThreshold || 400,
                    weight: product.shipping.weight?.toString() || '0',
                    dimensions: {
                        length: product.shipping.dimensions.length?.toString() || '0',
                        width: product.shipping.dimensions.width?.toString() || '0',
                        height: product.shipping.dimensions.height?.toString() || '0'
                    }
                },
                inventory: product.inventory,
                frequentlyBoughtTogether: product.frequentlyUsedProducts?.map((p) => p._id) || []
            })

            // Set up local image state (to handle both existing and new files)
            const existingImages = product.images.map((img) => ({
                id: img._id,
                file: null, // No file object for existing images
                url: img.url,
                alt: img.alt,
                isPrimary: img.isPrimary,
                order: img.order
            }))
            setImages(existingImages)
        }
    }, [productData, reset])

    useEffect(() => {
        setValue('images', images, { shouldValidate: true })
    }, [images, setValue])

    const handleInputChange = (field, value) => {
        setValue(field, value, { shouldDirty: true })
    }

    const handleNestedInputChange = (parent, field, value) => {
        setValue(`${parent}.${field}`, value, { shouldDirty: true })
    }

    const addArrayItem = (field, newItem) => {
        const prev = watch(field) || []
        setValue(field, Array.isArray(prev) ? [...prev, newItem] : [newItem], { shouldDirty: true })
    }

    const removeArrayItem = (field, index) => {
        const prev = watch(field) || []
        if (!Array.isArray(prev)) return
        let filtered = prev.filter((_, i) => i !== index)
        if (field === 'howToUse') {
            filtered = filtered.map((item, i) => ({ ...item, step: i + 1 }))
        }
        if (field === 'faqs') {
            filtered = filtered.map((item, i) => ({ ...item, order: i + 1 }))
        }
        setValue(field, filtered, { shouldDirty: true })
    }

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files)
        if (files.length === 0) return

        const newImages = files.map((file, index) => ({
            id: Date.now() + Math.random(),
            file,
            url: URL.createObjectURL(file),
            alt: '',
            isPrimary: images.length === 0 && index === 0,
            order: images.length + index + 1
        }))

        setImages((prev) => [...prev, ...newImages])
    }

    const removeImage = (id) => {
        setImages((prev) => {
            const filtered = prev.filter((img) => img.id !== id)
            if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
                filtered[0].isPrimary = true
            }
            return filtered.map((img, index) => ({ ...img, order: index + 1 }))
        })
    }

    const setPrimaryImage = (id) => {
        setImages((prev) =>
            prev.map((img) => ({
                ...img,
                isPrimary: img.id === id
            }))
        )
    }

    const updateImageAlt = (id, alt) => {
        setImages((prev) => prev.map((img) => (img.id === id ? { ...img, alt } : img)))
    }

    const getBasePriceFromDefaultVariant = () => {
        const defaultVariant = watch('variants')?.find((v) => v.isDefault) || watch('variants')?.[0]
        return defaultVariant ? parseInt(defaultVariant.price.original) || 0 : 0
    }

    const handleSubmitForm = async (data) => {
        try {
            // 1. Separate existing images from new files
            const newImageFiles = images.filter((img) => img.file).map((img) => img.file)
            let uploadedImages = []

            // 2. Upload new files if any
            if (newImageFiles.length > 0) {
                toast.info('Uploading new images...')
                const uploadResult = await uploadFilesMutation.mutateAsync({
                    files: newImageFiles,
                    category: 'products'
                })

                uploadedImages = uploadResult.successful.map((upload, index) => {
                    const originalImage = images.filter((img) => img.file)[upload.index]
                    return {
                        url: upload.url,
                        alt: originalImage?.alt || data.name,
                        isPrimary: originalImage?.isPrimary || false,
                        order: originalImage?.order || index + 1
                    }
                })
            }

            // 3. Combine existing images (that were not removed) with newly uploaded ones
            const existingImages = images
                .filter((img) => !img.file) // Keep only images that were already on the server
                .map((img) => ({
                    url: img.url,
                    alt: img.alt,
                    isPrimary: img.isPrimary,
                    order: img.order
                }))

            const finalImages = [...existingImages, ...uploadedImages]

            // 4. Prepare the final product payload
            const productData = {
                ...data,
                images: finalImages,
                basePrice: getBasePriceFromDefaultVariant(),
                discountPercentage: parseInt(data.discountPercentage),
                variants: data.variants.map((v) => ({
                    ...v,
                    price: {
                        original: parseInt(v.price.original),
                        discounted: parseInt(v.price.discounted),
                        currency: v.price.currency
                    },
                    stock: parseInt(v.stock),
                    weight: parseInt(v.weight)
                })),
                subscription: { ...data.subscription, discount: parseInt(data.subscription.discount) },
                frequentlyUsedProducts: data.frequentlyBoughtTogether || []
            }

            await updateProductMutation.mutateAsync({ id: productId, productData })

            toast.success('Product updated successfully!')
            router.push('/admin/products')
        } catch (error) {
            console.error('Update error:', error)
            toast.error(error?.message || 'Failed to update product.')
        }
    }

    const skinTypes = Object.values(ESkinType)
    const categories = Object.values(EProductCategory)
    const skinConcerns = Object.values(ESkinConcerns)
    const subscriptionIntervals = Object.values(ESubscriptionInterval)
    const badgeOptions = Object.values(EProductBadge)
    const statusOptions = Object.values(EProductStatus)

    if (isLoadingProduct) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                <span className="ml-2">Loading Product...</span>
            </div>
        )
    }

    if (isError) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Failed to load product</h2>
                    <p className="text-gray-600 mb-4">{productError?.message || 'Something went wrong.'}</p>
                    <Button onClick={() => router.push('/admin/products')}>Back to Products</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button
                    variant="outline"
                    size="sm"
                    asChild>
                    <Link href="/admin/products">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Products
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Edit Product</h1>
                    <p className="text-gray-600 mt-2">Update details for "{watch('name')}"</p>
                </div>
            </div>

            <form
                onSubmit={handleSubmit(handleSubmitForm)}
                className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Basic Information</CardTitle>
                        <CardDescription>Enter the fundamental details about your product</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Product Name *</label>
                                <Input
                                    {...register('name')}
                                    placeholder="e.g., Pure Radiance Oil"
                                    className={errors.name ? 'border-red-500' : ''}
                                />
                                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Slug *</label>
                                <Input
                                    {...register('slug')}
                                    placeholder="e.g., pure-radiance-oil"
                                    className={errors.slug ? 'border-red-500' : ''}
                                />
                                {errors.slug && <p className="text-xs text-red-600 mt-1">{errors.slug.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Short Description *</label>
                            <Input
                                {...register('description.short')}
                                placeholder="Brief product description"
                                className={errors.description?.short ? 'border-red-500' : ''}
                            />
                            {errors.description?.short && <p className="text-xs text-red-600 mt-1">{errors.description.short.message}</p>}
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Long Description</label>
                            <textarea
                                {...register('description.long')}
                                className="w-full p-3 border border-gray-300 rounded-md min-h-[100px]"
                                placeholder="Detailed product description"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Category *</label>
                                <Select
                                    value={watch('category')}
                                    onValueChange={(value) =>
                                        value != '' && setValue('category', value, { shouldValidate: true, shouldDirty: true })
                                    }>
                                    <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem
                                                key={cat}
                                                value={cat}>
                                                {cat}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.category && <p className="text-xs text-red-600 mt-1">Category is required</p>}
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Subcategory</label>
                                <Input
                                    {...register('subcategory')}
                                    placeholder="e.g., anti-aging"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Skin Types</label>
                                <div className="flex flex-wrap gap-2">
                                    {skinTypes.map((type) => (
                                        <Badge
                                            key={type}
                                            variant={watch('skinType')?.includes(type) ? 'default' : 'outline'}
                                            className={`cursor-pointer ${
                                                watch('skinType')?.includes(type) ? 'bg-teal-100 text-teal-700 border-teal-200' : 'hover:bg-gray-100'
                                            }`}
                                            onClick={() => {
                                                const currentSkinTypes = watch('skinType') || []
                                                const newSkinTypes = currentSkinTypes.includes(type)
                                                    ? currentSkinTypes.filter((t) => t !== type)
                                                    : [...currentSkinTypes, type]
                                                handleInputChange('skinType', newSkinTypes)
                                            }}>
                                            {type.replace('_', ' ')}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Skin Concerns</label>
                                <div className="space-y-3">
                                    {/* Custom Skin Concern Input */}
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Type a skin concern (e.g., acne, dryness, aging)"
                                            value={watch('newSkinConcern') || ''}
                                            onChange={(e) => setValue('newSkinConcern', e.target.value)}
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault()
                                                    const newConcern = e.target.value.trim()
                                                    if (newConcern && !watch('skinConcerns')?.includes(newConcern)) {
                                                        const currentConcerns = watch('skinConcerns') || []
                                                        const updatedConcerns = [...currentConcerns, newConcern]
                                                        handleInputChange('skinConcerns', updatedConcerns)
                                                        setValue('newSkinConcern', '')
                                                    }
                                                }
                                            }}
                                            className="flex-1"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                const newConcern = watch('newSkinConcern')?.trim()
                                                if (newConcern && !watch('skinConcerns')?.includes(newConcern)) {
                                                    const currentConcerns = watch('skinConcerns') || []
                                                    const updatedConcerns = [...currentConcerns, newConcern]
                                                    handleInputChange('skinConcerns', updatedConcerns)
                                                    setValue('newSkinConcern', '')
                                                }
                                            }}>
                                            Add
                                        </Button>
                                    </div>

                                    {/* Predefined Options */}
                                    <div>
                                        <p className="text-xs text-gray-500 mb-2">Quick add common concerns:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {skinConcerns.map((concern) => (
                                                <Badge
                                                    key={concern}
                                                    variant={watch('skinConcerns')?.includes(concern) ? 'default' : 'outline'}
                                                    className={`cursor-pointer ${
                                                        watch('skinConcerns')?.includes(concern)
                                                            ? 'bg-teal-100 text-teal-700 border-teal-200'
                                                            : 'hover:bg-gray-100'
                                                    }`}
                                                    onClick={() => {
                                                        const currentConcerns = watch('skinConcerns') || []
                                                        const newSkinConcerns = currentConcerns.includes(concern)
                                                            ? currentConcerns.filter((c) => c !== concern)
                                                            : [...currentConcerns, concern]
                                                        handleInputChange('skinConcerns', newSkinConcerns)
                                                    }}>
                                                    {concern}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Selected Skin Concerns */}
                                    {watch('skinConcerns')?.length > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500 mb-2">Selected concerns:</p>
                                            <div className="flex flex-wrap gap-2">
                                                {watch('skinConcerns').map((concern, index) => (
                                                    <Badge
                                                        key={`${concern}-${index}`}
                                                        variant="default"
                                                        className="bg-teal-100 text-teal-700 border-teal-200 cursor-pointer"
                                                        onClick={() => {
                                                            const currentConcerns = watch('skinConcerns') || []
                                                            const updatedConcerns = currentConcerns.filter((c, i) => i !== index)
                                                            handleInputChange('skinConcerns', updatedConcerns)
                                                        }}>
                                                        {concern} <X className="w-3 h-3 ml-1" />
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Product Images</CardTitle>
                        <CardDescription>Upload product images (first image will be the primary image)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    id="image-upload"
                                />
                                <label
                                    htmlFor="image-upload"
                                    className="cursor-pointer">
                                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-600 mb-2">Click to upload images or drag and drop</p>
                                    <p className="text-sm text-gray-500">PNG, JPG, GIF up to 10MB each</p>
                                </label>
                            </div>

                            {images.length > 0 && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {images.map((image) => (
                                            <div
                                                key={image.id}
                                                className="relative group border border-gray-200 rounded-lg p-3">
                                                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
                                                    <img
                                                        src={image.url}
                                                        alt={image.alt || 'Product image'}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Input
                                                        placeholder="Alt text (optional)"
                                                        value={image.alt}
                                                        onChange={(e) => updateImageAlt(image.id, e.target.value)}
                                                        className="text-xs"
                                                    />
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex gap-1">
                                                            {image.isPrimary && <Badge variant="new">Primary</Badge>}
                                                            {!image.isPrimary && (
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="text-xs h-6"
                                                                    onClick={() => setPrimaryImage(image.id)}>
                                                                    Set Primary
                                                                </Button>
                                                            )}
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="sm"
                                                            className="w-6 h-6 p-0"
                                                            onClick={() => removeImage(image.id)}>
                                                            <X className="w-3 h-3" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Pricing & Variants</CardTitle>
                        <CardDescription>Set pricing and product variants</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Base Price (₹) *</label>
                                <Input
                                    type="number"
                                    value={getBasePriceFromDefaultVariant()}
                                    readOnly
                                    placeholder="Auto-calculated from default variant"
                                    className="bg-gray-50"
                                />
                                <p className="text-xs text-gray-500 mt-1">Calculated from the default variant's original price</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Discount Percentage (%)</label>
                                <Input
                                    type="number"
                                    {...register('discountPercentage')}
                                    placeholder="20"
                                    min="0"
                                    max="100"
                                />
                            </div>
                        </div>

                        {/* Variants */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Product Variants</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        addArrayItem('variants', {
                                            size: '',
                                            price: { original: '', discounted: '', currency: 'INR' },
                                            stock: '',
                                            sku: '',
                                            weight: '',
                                            isDefault: false
                                        })
                                    }>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Variant
                                </Button>
                            </div>

                            <div className="space-y-4">
                                {Array.isArray(watch('variants'))
                                    ? watch('variants').map((variant, index) => (
                                          <div
                                              key={index}
                                              className="p-4 border border-gray-200 rounded-lg">
                                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Size</label>
                                                      <Input
                                                          {...register(`variants.${index}.size`)}
                                                          placeholder="100g"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Original Price (₹)</label>
                                                      <Input
                                                          type="number"
                                                          {...register(`variants.${index}.price.original`)}
                                                          placeholder="499"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Discounted Price (₹)</label>
                                                      <Input
                                                          type="number"
                                                          {...register(`variants.${index}.price.discounted`)}
                                                          placeholder="399"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Stock</label>
                                                      <Input
                                                          type="number"
                                                          {...register(`variants.${index}.stock`)}
                                                          placeholder="100"
                                                      />
                                                  </div>
                                              </div>
                                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">SKU</label>
                                                      <Input
                                                          {...register(`variants.${index}.sku`)}
                                                          placeholder="PRO-100G-001"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Weight (g)</label>
                                                      <Input
                                                          type="number"
                                                          {...register(`variants.${index}.weight`)}
                                                          placeholder="150"
                                                      />
                                                  </div>
                                              </div>
                                              <div className="flex items-center justify-between mt-4">
                                                  <div className="flex items-center gap-2">
                                                      <Switch
                                                          checked={variant.isDefault}
                                                          onCheckedChange={(checked) => {
                                                              const newVariants = watch('variants').map((v, i) => ({
                                                                  ...v,
                                                                  isDefault: i === index ? checked : false
                                                              }))
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                      />
                                                      <span className="text-sm text-gray-700">Default variant</span>
                                                  </div>
                                                  {watch('variants').length > 1 && (
                                                      <Button
                                                          type="button"
                                                          variant="destructive"
                                                          size="sm"
                                                          onClick={() => removeArrayItem('variants', index)}>
                                                          Remove
                                                      </Button>
                                                  )}
                                              </div>
                                          </div>
                                      ))
                                    : null}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* The rest of the form components (Attributes, Ingredients, etc.) will be added in subsequent steps */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Product Attributes</CardTitle>
                        <CardDescription>Set product characteristics and certifications</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {Object.entries(watch('attributes') || {}).map(([key, value]) => (
                                <div
                                    key={key}
                                    className="flex items-center space-x-2">
                                    <Switch
                                        checked={!!value}
                                        onCheckedChange={(checked) => handleNestedInputChange('attributes', key, checked)}
                                    />
                                    <label className="text-sm text-gray-700 capitalize">{key.replace(/_/g, ' ')}</label>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Key Benefits & Ingredients</CardTitle>
                        <CardDescription>Highlight the main benefits and key ingredients</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Key Benefits</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addArrayItem('keyBenefits', '')}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Benefit
                                </Button>
                            </div>
                            <div className="space-y-2">
                                {Array.isArray(watch('keyBenefits'))
                                    ? watch('keyBenefits').map((benefit, index) => (
                                          <div
                                              key={index}
                                              className="flex gap-2">
                                              <Input
                                                  {...register(`keyBenefits.${index}`)}
                                                  placeholder="e.g., Reduces fine lines and wrinkles"
                                              />
                                              {watch('keyBenefits').length > 1 && (
                                                  <Button
                                                      type="button"
                                                      variant="outline"
                                                      size="sm"
                                                      onClick={() => removeArrayItem('keyBenefits', index)}>
                                                      <X className="w-4 h-4" />
                                                  </Button>
                                              )}
                                          </div>
                                      ))
                                    : null}
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Ingredients</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addArrayItem('ingredients', { name: '', purpose: '', concentration: '', featured: false })}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Ingredient
                                </Button>
                            </div>
                            <div className="space-y-4">
                                {Array.isArray(watch('ingredients'))
                                    ? watch('ingredients').map((ingredient, index) => (
                                          <div
                                              key={index}
                                              className="p-4 border border-gray-200 rounded-lg">
                                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Name</label>
                                                      <Input
                                                          {...register(`ingredients.${index}.name`)}
                                                          placeholder="Hyaluronic Acid"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Purpose</label>
                                                      <Input
                                                          {...register(`ingredients.${index}.purpose`)}
                                                          placeholder="Deep hydration"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Concentration</label>
                                                      <Input
                                                          {...register(`ingredients.${index}.concentration`)}
                                                          placeholder="2%"
                                                      />
                                                  </div>
                                              </div>
                                              <div className="flex items-center justify-between mt-4">
                                                  <div className="flex items-center gap-2">
                                                      <Switch
                                                          checked={ingredient.featured}
                                                          onCheckedChange={(checked) => {
                                                              setValue(`ingredients.${index}.featured`, checked, { shouldDirty: true })
                                                          }}
                                                      />
                                                      <span className="text-sm text-gray-700">Featured ingredient</span>
                                                  </div>
                                                  {watch('ingredients').length > 1 && (
                                                      <Button
                                                          type="button"
                                                          variant="destructive"
                                                          size="sm"
                                                          onClick={() => removeArrayItem('ingredients', index)}>
                                                          Remove
                                                      </Button>
                                                  )}
                                              </div>
                                          </div>
                                      ))
                                    : null}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">How to Use</CardTitle>
                        <CardDescription>Provide step-by-step usage instructions</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Usage Steps</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const newStep = { step: (watch('howToUse') || []).length + 1, instruction: '' }
                                        addArrayItem('howToUse', newStep)
                                    }}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Step
                                </Button>
                            </div>
                            <div className="space-y-3">
                                {Array.isArray(watch('howToUse'))
                                    ? watch('howToUse').map((step, index) => (
                                          <div
                                              key={index}
                                              className="flex gap-3 items-start">
                                              <div className="w-8 h-8 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center text-sm font-medium mt-1">
                                                  {step.step}
                                              </div>
                                              <div className="flex-1">
                                                  <Input
                                                      {...register(`howToUse.${index}.instruction`)}
                                                      placeholder="Enter step instruction"
                                                  />
                                              </div>
                                              {watch('howToUse').length > 1 && (
                                                  <Button
                                                      type="button"
                                                      variant="outline"
                                                      size="sm"
                                                      onClick={() => removeArrayItem('howToUse', index)}>
                                                      <X className="w-4 h-4" />
                                                  </Button>
                                              )}
                                          </div>
                                      ))
                                    : null}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Frequently Asked Questions</CardTitle>
                        <CardDescription>Add common questions and answers about the product</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">FAQs</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addArrayItem('faqs', { question: '', answer: '', order: (watch('faqs') || []).length + 1 })}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add FAQ
                                </Button>
                            </div>
                            <div className="space-y-4">
                                {Array.isArray(watch('faqs'))
                                    ? watch('faqs').map((faq, index) => (
                                          <div
                                              key={index}
                                              className="p-4 border border-gray-200 rounded-lg space-y-3">
                                              <div>
                                                  <label className="text-sm font-medium text-gray-700 mb-1 block">Question</label>
                                                  <Input
                                                      {...register(`faqs.${index}.question`)}
                                                      placeholder="Enter FAQ question"
                                                  />
                                              </div>
                                              <div>
                                                  <label className="text-sm font-medium text-gray-700 mb-1 block">Answer</label>
                                                  <textarea
                                                      className="w-full p-3 border border-gray-300 rounded-md min-h-[80px]"
                                                      {...register(`faqs.${index}.answer`)}
                                                      placeholder="Enter FAQ answer"
                                                  />
                                              </div>
                                              <div className="flex justify-between items-center">
                                                  <span className="text-sm text-gray-500">Order: {faq.order}</span>
                                                  {watch('faqs').length > 1 && (
                                                      <Button
                                                          type="button"
                                                          variant="destructive"
                                                          size="sm"
                                                          onClick={() => removeArrayItem('faqs', index)}>
                                                          Remove FAQ
                                                      </Button>
                                                  )}
                                              </div>
                                          </div>
                                      ))
                                    : null}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Product Status & Settings</CardTitle>
                        <CardDescription>Configure product visibility and additional settings</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Status</label>
                                <Select
                                    value={watch('status')}
                                    onValueChange={(value) => value != '' && handleInputChange('status', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statusOptions.map((status) => (
                                            <SelectItem
                                                key={status}
                                                value={status}>
                                                {status.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Badges</label>
                                <div className="flex flex-wrap gap-2">
                                    {badgeOptions.map((badge) => (
                                        <Badge
                                            key={badge}
                                            variant={watch('badges')?.includes(badge) ? 'default' : 'outline'}
                                            className={`cursor-pointer ${
                                                watch('badges')?.includes(badge) ? 'bg-teal-100 text-teal-700 border-teal-200' : 'hover:bg-gray-100'
                                            }`}
                                            onClick={() => {
                                                const currentBadges = watch('badges') || []
                                                const newBadges = currentBadges.includes(badge)
                                                    ? currentBadges.filter((b) => b !== badge)
                                                    : [...currentBadges, badge]
                                                handleInputChange('badges', newBadges)
                                            }}>
                                            {badge.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-6">
                            <h3 className="text-md font-semibold text-gray-900">Shipping Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Free Shipping Threshold (₹)</label>
                                    <Input
                                        type="number"
                                        {...register('shipping.freeShippingThreshold')}
                                        placeholder="400"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Product Weight (g)</label>
                                    <Input
                                        type="number"
                                        {...register('shipping.weight')}
                                        placeholder="150"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Dimensions (L×W×H cm)</label>
                                    <div className="flex gap-1">
                                        <Input
                                            type="number"
                                            {...register('shipping.dimensions.length')}
                                            placeholder="L"
                                            className="text-xs"
                                        />
                                        <Input
                                            type="number"
                                            {...register('shipping.dimensions.width')}
                                            placeholder="W"
                                            className="text-xs"
                                        />
                                        <Input
                                            type="number"
                                            {...register('shipping.dimensions.height')}
                                            placeholder="H"
                                            className="text-xs"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-md font-semibold text-gray-900">Inventory Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        checked={watch('inventory.trackQuantity')}
                                        onCheckedChange={(checked) => handleNestedInputChange('inventory', 'trackQuantity', checked)}
                                    />
                                    <label className="text-sm text-gray-700">Track Quantity</label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        checked={watch('inventory.continueSellingWhenOutOfStock')}
                                        onCheckedChange={(checked) => handleNestedInputChange('inventory', 'continueSellingWhenOutOfStock', checked)}
                                    />
                                    <label className="text-sm text-gray-700">Continue Selling When Out of Stock</label>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Low Stock Threshold</label>
                                    <Input
                                        type="number"
                                        {...register('inventory.lowStockThreshold')}
                                        placeholder="10"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={watch('subscription.available')}
                                    onCheckedChange={(checked) => handleNestedInputChange('subscription', 'available', checked)}
                                />
                                <span className="text-sm font-medium text-gray-700">Enable Subscription</span>
                            </div>

                            {watch('subscription.available') && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-2 block">Subscription Discount (%)</label>
                                        <Input
                                            type="number"
                                            {...register('subscription.discount')}
                                            placeholder="10"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-2 block">Available Intervals</label>
                                        <div className="flex flex-wrap gap-2">
                                            {subscriptionIntervals.map((interval) => (
                                                <Badge
                                                    key={interval}
                                                    variant={watch('subscription.intervals')?.includes(interval) ? 'default' : 'outline'}
                                                    className={`cursor-pointer ${
                                                        watch('subscription.intervals')?.includes(interval)
                                                            ? 'bg-teal-100 text-teal-700 border-teal-200'
                                                            : 'hover:bg-gray-100'
                                                    }`}
                                                    onClick={() => {
                                                        const currentIntervals = watch('subscription.intervals') || []
                                                        const newIntervals = currentIntervals.includes(interval)
                                                            ? currentIntervals.filter((i) => i !== interval)
                                                            : [...currentIntervals, interval]
                                                        handleNestedInputChange('subscription', 'intervals', newIntervals)
                                                    }}>
                                                    {interval.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Frequently Bought Together */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Frequently Bought Together</CardTitle>
                        <CardDescription>Select products that are commonly purchased together with this product</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Related Products</label>
                                <span className="text-xs text-gray-500">{watch('frequentlyBoughtTogether')?.length || 0}/10 selected</span>
                            </div>
                            <FieldError error={errors.frequentlyBoughtTogether} />

                            {allProductsData?.data?.products?.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                                    {allProductsData.data.products
                                        .filter((product) => product._id !== productId) // Exclude current product
                                        .map((product) => {
                                            const isSelected = watch('frequentlyBoughtTogether')?.includes(product._id)
                                            return (
                                                <div
                                                    key={product._id}
                                                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                                        isSelected ? 'border-teal-500 bg-teal-50' : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        const currentSelected = watch('frequentlyBoughtTogether') || []
                                                        const newSelected = isSelected
                                                            ? currentSelected.filter((id) => id !== product._id)
                                                            : [...currentSelected, product._id]
                                                        handleInputChange('frequentlyBoughtTogether', newSelected)
                                                    }}>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                            {product.images?.[0]?.url ? (
                                                                <img
                                                                    src={product.images[0].url}
                                                                    alt={product.name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <ImageIcon className="w-6 h-6 text-gray-400" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="text-sm font-medium text-gray-900 truncate">{product.name}</h4>
                                                            <p className="text-xs text-gray-500 truncate">{product.category}</p>
                                                            <p className="text-xs text-gray-600">
                                                                ₹{product.basePrice || product.variants?.[0]?.price?.original || 'N/A'}
                                                            </p>
                                                        </div>
                                                        <div className="flex-shrink-0">
                                                            <div
                                                                className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                                                    isSelected ? 'bg-teal-500 border-teal-500' : 'border-gray-300'
                                                                }`}>
                                                                {isSelected && <div className="w-2 h-2 bg-white rounded-sm" />}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-gray-500">No products available for selection</p>
                                </div>
                            )}

                            {watch('frequentlyBoughtTogether')?.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Products:</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {watch('frequentlyBoughtTogether').map((productId) => {
                                            const product = allProductsData?.data?.products?.find((p) => p._id === productId)
                                            return (
                                                <Badge
                                                    key={productId}
                                                    variant="secondary"
                                                    className="bg-teal-100 text-teal-700 border-teal-200">
                                                    {product?.name || productId}
                                                </Badge>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-end pt-6 border-t gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push('/admin/products')}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || updateProductMutation.isPending}
                        className="bg-teal-600 hover:bg-teal-700">
                        {isSubmitting || updateProductMutation.isPending ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4 mr-2" />
                        )}
                        Update Product
                    </Button>
                </div>
            </form>
        </div>
    )
}

