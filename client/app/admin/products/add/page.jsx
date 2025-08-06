'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
import Link from 'next/link'
import { toast } from 'sonner'
import { useCreateProduct, useAdminProducts } from '@/hooks/useAdminProducts'
import { useUploadMultipleFiles } from '@/hooks/useUpload'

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

export default function AddProductPage() {
    const router = useRouter()
    const createProductMutation = useCreateProduct()
    const uploadFilesMutation = useUploadMultipleFiles()
    const { data: allProductsData } = useAdminProducts({ limit: 100 }) // Fetch all products for selection

    // --- react-hook-form setup with enhanced validation ---
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting, touchedFields },
        setValue,
        watch,
        getValues,
        trigger,
        control,
        clearErrors,
        setError
    } = useForm({
        resolver: zodResolver(productSchema),
        mode: 'onChange', // Changed to onChange for immediate validation
        reValidateMode: 'onChange',
        defaultValues: {
            name: '',
            slug: '',
            description: { short: '', long: '' },
            category: '',
            subcategory: '',
            skinType: [],
            keyBenefits: [''],
            skinConcerns: [],
            images: [],
            variants: [
                {
                    size: '',
                    price: { original: '', discounted: '', currency: 'INR' },
                    stock: '',
                    sku: '',
                    weight: '',
                    isDefault: true
                }
            ],
            discountPercentage: '0',
            subscription: {
                available: false,
                discount: '10',
                intervals: []
            },
            attributes: {
                paraben_free: false,
                sulfate_free: false,
                clinically_tested: false,
                cruelty_free: false,
                vegan: false,
                organic: false,
                dermatologist_tested: false
            },
            ingredients: [{ name: '', purpose: '', concentration: '', featured: false }],
            keyIngredients: [],
            howToUse: [{ step: 1, instruction: '' }],
            faqs: [{ question: '', answer: '', order: 1 }],
            status: 'active',
            badges: [],
            shipping: {
                freeShippingThreshold: 400,
                weight: '',
                dimensions: { length: '', width: '', height: '' }
            },
            inventory: {
                trackQuantity: true,
                continueSellingWhenOutOfStock: false,
                lowStockThreshold: 10
            },
            frequentlyBoughtTogether: []
        }
    })

    const [images, setImages] = useState([])

    useEffect(() => {
        setValue('images', images, { shouldValidate: true })
        trigger('images') // Trigger validation for images
    }, [images, setValue, trigger])

    const handleInputChange = async (field, value) => {
        setValue(field, value, { shouldValidate: true })
        await trigger(field) // Immediate validation
    }

    const handleNestedInputChange = async (parent, field, value) => {
        setValue(`${parent}.${field}`, value, { shouldValidate: true })
        await trigger(`${parent}.${field}`)
    }

    const handleArrayInputChange = async (field, index, value) => {
        const current = watch(field)
        const prev = Array.isArray(current) ? current : []
        const updated = prev.map((item, i) => (i === index ? value : item))
        if (updated.length === 0) {
            updated[index] = value
        }
        setValue(field, updated, { shouldValidate: true })
        await trigger(field)
    }

    const addArrayItem = async (field, newItem) => {
        const prev = watch(field) || []
        setValue(field, Array.isArray(prev) ? [...prev, newItem] : [newItem], { shouldValidate: true })
        await trigger(field)
    }

    const removeArrayItem = async (field, index) => {
        const prev = watch(field) || []
        if (!Array.isArray(prev)) return
        let filtered = prev.filter((_, i) => i !== index)
        // Update step/order if needed
        if (field === 'howToUse') {
            filtered = filtered.map((item, i) => ({ ...item, step: i + 1 }))
        }
        if (field === 'faqs') {
            filtered = filtered.map((item, i) => ({ ...item, order: i + 1 }))
        }
        setValue(field, filtered, { shouldValidate: true })
        await trigger(field)
    }

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files)

        if (files.length === 0) {
            return
        }

        // Validate file types and sizes
        const maxSize = 10 * 1024 * 1024 // 10MB
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']

        const invalidFiles = files.filter((file) => !allowedTypes.includes(file.type) || file.size > maxSize)

        if (invalidFiles.length > 0) {
            toast.error('Some files are invalid. Please upload images (PNG, JPG, GIF, WEBP) under 10MB.')
            return
        }

        const newImages = files.map((file, index) => {
            return {
                id: Date.now() + Math.random(),
                file,
                url: URL.createObjectURL(file),
                alt: '',
                isPrimary: images.length === 0 && index === 0,
                order: images.length + index + 1
            }
        })

        setImages((prev) => [...prev, ...newImages])
    }

    const removeImage = (id) => {
        setImages((prev) => {
            const filtered = prev.filter((img) => img.id !== id)
            // If we removed the primary image, make the first remaining image primary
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
        setImages((prev) =>
            prev.map((img) => ({
                ...img,
                alt: img.id === id ? alt : img.alt
            }))
        )
    }

    const generateSlug = (name) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim()
    }

    const getBasePriceFromDefaultVariant = () => {
        const defaultVariant = watch('variants')?.find((v) => v.isDefault) || watch('variants')?.[0]
        return defaultVariant ? parseInt(defaultVariant.price.original) || 0 : 0
    }

    const handleNameChange = async (name) => {
        await handleInputChange('name', name)
        if (!watch('slug')) {
            await handleInputChange('slug', generateSlug(name))
        }
    }

    const validateForm = async () => {
        const isValid = await trigger()
        if (!isValid) {
            // Show toast for validation errors
            toast.error('Please fix all validation errors before submitting.')

            // Scroll to first error
            const firstErrorField = Object.keys(errors)[0]
            if (firstErrorField) {
                const element = document.querySelector(`[name="${firstErrorField}"]`)
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    element.focus()
                }
            }

            return false
        }
        return true
    }

    const handleSubmitForm = async (data) => {
        try {
            // Validate form first
            const isValid = await validateForm()
            if (!isValid) return

            // Additional custom validations
            if (images.length === 0) {
                setError('images', { type: 'required', message: 'At least one product image is required' })
                toast.error('Please upload at least one product image.')
                return
            }

            // Validate that at least one variant exists and is properly filled
            const validVariants = data.variants.filter((v) => v.size && v.price.original && v.stock && v.sku)
            if (validVariants.length === 0) {
                setError('variants', { type: 'required', message: 'At least one complete variant is required' })
                toast.error('Please add at least one complete product variant.')
                return
            }

            // Validate key benefits
            const validBenefits = data.keyBenefits.filter((benefit) => benefit.trim())
            if (validBenefits.length === 0) {
                setError('keyBenefits', { type: 'required', message: 'At least one key benefit is required' })
                toast.error('Please add at least one key benefit.')
                return
            }

            // Validate ingredients
            const validIngredients = data.ingredients.filter((ing) => ing.name.trim())
            if (validIngredients.length === 0) {
                setError('ingredients', { type: 'required', message: 'At least one ingredient is required' })
                toast.error('Please add at least one ingredient.')
                return
            }

            // Validate how to use steps
            const validSteps = data.howToUse.filter((step) => step.instruction.trim())
            if (validSteps.length === 0) {
                setError('howToUse', { type: 'required', message: 'At least one usage step is required' })
                toast.error('Please add at least one usage instruction.')
                return
            }

            // Upload images first if any
            let uploadedImages = []
            if (images.length > 0) {
                toast.info('Uploading images...')
                const imageFiles = images.map((img) => img.file)
                const uploadResult = await uploadFilesMutation.mutateAsync({
                    files: imageFiles,
                    category: 'products'
                })

                // Map uploaded images to the expected format matching API schema
                uploadedImages = uploadResult.successful.map((upload, index) => {
                    const originalImage = images.find((img, i) => i === upload.index)
                    return {
                        url: upload.url,
                        alt: originalImage?.alt || data.name,
                        isPrimary: originalImage?.isPrimary || false,
                        order: originalImage?.order || index + 1
                    }
                })
            }

            // Calculate variant prices and ensure proper data types
            const updatedVariants = validVariants.map((variant) => ({
                size: variant.size,
                price: {
                    original: parseInt(variant.price.original) || 0,
                    discounted: variant.price.discounted ? parseInt(variant.price.discounted) : parseInt(variant.price.original) || 0,
                    currency: variant.price.currency || 'INR'
                },
                stock: parseInt(variant.stock) || 0,
                sku: variant.sku,
                weight: parseInt(variant.weight) || 0,
                isDefault: variant.isDefault
            }))

            // Prepare key ingredients
            const keyIngredients = validIngredients.filter((ing) => ing.featured).map((ing) => ing.name)

            // Prepare the product data exactly matching the API schema
            const productData = {
                name: data.name,
                slug: data.slug,
                description: {
                    short: data.description.short,
                    long: data.description.long
                },
                category: data.category,
                subcategory: data.subcategory || undefined,
                skinType: data.skinType,
                keyBenefits: validBenefits,
                skinConcerns: data.skinConcerns,
                images: uploadedImages,
                variants: updatedVariants,
                basePrice: getBasePriceFromDefaultVariant(),
                discountPercentage: parseInt(data.discountPercentage),
                subscription: {
                    available: data.subscription.available,
                    discount: parseInt(data.subscription.discount),
                    intervals: data.subscription.intervals
                },
                attributes: data.attributes,
                ingredients: validIngredients,
                keyIngredients: keyIngredients,
                howToUse: validSteps,
                faqs: data.faqs.filter((faq) => faq.question.trim() && faq.answer.trim()),
                status: data.status,
                badges: data.badges,
                shipping: {
                    freeShippingThreshold: data.shipping.freeShippingThreshold,
                    weight: parseInt(data.shipping.weight) || 0,
                    dimensions: {
                        length: parseInt(data.shipping.dimensions.length) || 0,
                        width: parseInt(data.shipping.dimensions.width) || 0,
                        height: parseInt(data.shipping.dimensions.height) || 0
                    }
                },
                inventory: {
                    trackQuantity: data.inventory.trackQuantity,
                    continueSellingWhenOutOfStock: data.inventory.continueSellingWhenOutOfStock,
                    lowStockThreshold: data.inventory.lowStockThreshold
                },
                frequentlyUsedProducts: data.frequentlyBoughtTogether || []
            }

            // Remove undefined fields to match API expectations
            Object.keys(productData).forEach((key) => {
                if (productData[key] === undefined) {
                    delete productData[key]
                }
            })

            // Create the product
            await createProductMutation.mutateAsync(productData)

            // Redirect to products list on success
            toast.success('Product created successfully!')
            router.push('/admin/products')
        } catch (error) {
            console.error('Submit error:', error)
            toast.error(error?.message || 'Failed to create product. Please try again.')
        }
    }

    // Get values from exported constants
    const skinTypes = Object.values(ESkinType)
    const categories = Object.values(EProductCategory)
    const skinConcerns = Object.values(ESkinConcerns)
    const subscriptionIntervals = Object.values(ESubscriptionInterval)
    const badgeOptions = Object.values(EProductBadge)
    const statusOptions = Object.values(EProductStatus)

    return (
        <div className="space-y-6">
            {/* Header */}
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
                    <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
                    <p className="text-gray-600 mt-2">Create a new product in your catalog</p>
                </div>
            </div>

            <form
                onSubmit={handleSubmit(handleSubmitForm)}
                className="space-y-6">
                {/* Basic Information */}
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
                                    className={errors.name ? 'border-red-500 focus:border-red-500' : ''}
                                    onChange={(e) => handleNameChange(e.target.value)}
                                />
                                <FieldError error={errors.name} />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Slug *</label>
                                <Input
                                    {...register('slug')}
                                    placeholder="e.g., pure-radiance-oil"
                                    className={errors.slug ? 'border-red-500 focus:border-red-500' : ''}
                                    onChange={(e) => handleInputChange('slug', e.target.value)}
                                />
                                <FieldError error={errors.slug} />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Short Description *</label>
                            <Input
                                {...register('description.short')}
                                placeholder="Brief product description"
                                className={errors.description?.short ? 'border-red-500 focus:border-red-500' : ''}
                                onChange={(e) => handleNestedInputChange('description', 'short', e.target.value)}
                            />
                            <FieldError error={errors.description?.short} />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Long Description</label>
                            <textarea
                                {...register('description.long')}
                                className={`w-full p-3 border rounded-md min-h-[100px] ${
                                    errors.description?.long ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="Detailed product description"
                                onChange={(e) => handleNestedInputChange('description', 'long', e.target.value)}
                            />
                            <FieldError error={errors.description?.long} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Category *</label>
                                <Select
                                    value={watch('category')}
                                    onValueChange={(value) => handleInputChange('category', value)}>
                                    <SelectTrigger className={errors.category ? 'border-red-500 focus:border-red-500' : ''}>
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
                                <FieldError error={errors.category} />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Subcategory</label>
                                <Input
                                    {...register('subcategory')}
                                    placeholder="e.g., anti-aging"
                                    onChange={(e) => handleInputChange('subcategory', e.target.value)}
                                />
                                <FieldError error={errors.subcategory} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Skin Types</label>
                                <div className="flex flex-wrap gap-2">
                                    {skinTypes.map((type) => (
                                        <Badge
                                            key={type}
                                            variant={watch('skinType').includes(type) ? 'default' : 'outline'}
                                            className={`cursor-pointer ${
                                                watch('skinType').includes(type) ? 'bg-teal-100 text-teal-700 border-teal-200' : 'hover:bg-gray-100'
                                            }`}
                                            onClick={() => {
                                                const newSkinTypes = watch('skinType').includes(type)
                                                    ? watch('skinType').filter((t) => t !== type)
                                                    : [...watch('skinType'), type]
                                                handleInputChange('skinType', newSkinTypes)
                                            }}>
                                            {type.replace('_', ' ')}
                                        </Badge>
                                    ))}
                                </div>
                                <FieldError error={errors.skinType} />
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
                                                    if (newConcern && !watch('skinConcerns').includes(newConcern)) {
                                                        const updatedConcerns = [...watch('skinConcerns'), newConcern]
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
                                                if (newConcern && !watch('skinConcerns').includes(newConcern)) {
                                                    const updatedConcerns = [...watch('skinConcerns'), newConcern]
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
                                                    variant={watch('skinConcerns').includes(concern) ? 'default' : 'outline'}
                                                    className={`cursor-pointer ${
                                                        watch('skinConcerns').includes(concern)
                                                            ? 'bg-teal-100 text-teal-700 border-teal-200'
                                                            : 'hover:bg-gray-100'
                                                    }`}
                                                    onClick={() => {
                                                        const newSkinConcerns = watch('skinConcerns').includes(concern)
                                                            ? watch('skinConcerns').filter((c) => c !== concern)
                                                            : [...watch('skinConcerns'), concern]
                                                        handleInputChange('skinConcerns', newSkinConcerns)
                                                    }}>
                                                    {concern}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Selected Skin Concerns */}
                                    {watch('skinConcerns').length > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500 mb-2">Selected concerns:</p>
                                            <div className="flex flex-wrap gap-2">
                                                {watch('skinConcerns').map((concern, index) => (
                                                    <Badge
                                                        key={`${concern}-${index}`}
                                                        variant="default"
                                                        className="bg-teal-100 text-teal-700 border-teal-200 cursor-pointer"
                                                        onClick={() => {
                                                            const updatedConcerns = watch('skinConcerns').filter((c, i) => i !== index)
                                                            handleInputChange('skinConcerns', updatedConcerns)
                                                        }}>
                                                        {concern} <X className="w-3 h-3 ml-1" />
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <FieldError error={errors.skinConcerns} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Product Images */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Product Images *</CardTitle>
                        <CardDescription>Upload product images (first image will be the primary image)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div
                                className={`border-2 border-dashed rounded-lg p-6 text-center ${
                                    errors.images ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}>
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
                                    <p className="text-sm text-gray-500">PNG, JPG, GIF, WEBP up to 10MB each</p>
                                </label>
                            </div>
                            <FieldError error={errors.images} />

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

                {/* Pricing & Variants */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Pricing & Variants *</CardTitle>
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
                                    value={watch('discountPercentage')}
                                    onChange={(e) => handleInputChange('discountPercentage', e.target.value)}
                                    placeholder="20"
                                    min="0"
                                    max="100"
                                    className={errors.discountPercentage ? 'border-red-500 focus:border-red-500' : ''}
                                />
                                <FieldError error={errors.discountPercentage} />
                            </div>
                        </div>

                        {/* Variants */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Product Variants *</label>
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
                            <FieldError error={errors.variants} />

                            <div className="space-y-4">
                                {Array.isArray(watch('variants'))
                                    ? watch('variants').map((variant, index) => (
                                          <div
                                              key={index}
                                              className={`p-4 border rounded-lg ${
                                                  errors.variants?.[index] ? 'border-red-500 bg-red-50' : 'border-gray-200'
                                              }`}>
                                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Size *</label>
                                                      <Input
                                                          value={variant.size}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].size = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="100g"
                                                          className={errors.variants?.[index]?.size ? 'border-red-500 focus:border-red-500' : ''}
                                                      />
                                                      <FieldError error={errors.variants?.[index]?.size} />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Original Price (₹) *</label>
                                                      <Input
                                                          type="number"
                                                          value={variant.price.original}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].price.original = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="499"
                                                          className={
                                                              errors.variants?.[index]?.price?.original ? 'border-red-500 focus:border-red-500' : ''
                                                          }
                                                      />
                                                      <FieldError error={errors.variants?.[index]?.price?.original} />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Discounted Price (₹)</label>
                                                      <Input
                                                          type="number"
                                                          value={variant.price.discounted}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].price.discounted = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="399"
                                                          className={
                                                              errors.variants?.[index]?.price?.discounted ? 'border-red-500 focus:border-red-500' : ''
                                                          }
                                                      />
                                                      <FieldError error={errors.variants?.[index]?.price?.discounted} />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Stock *</label>
                                                      <Input
                                                          type="number"
                                                          value={variant.stock}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].stock = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="100"
                                                          className={errors.variants?.[index]?.stock ? 'border-red-500 focus:border-red-500' : ''}
                                                      />
                                                      <FieldError error={errors.variants?.[index]?.stock} />
                                                  </div>
                                              </div>
                                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">SKU *</label>
                                                      <Input
                                                          value={variant.sku}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].sku = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="PRO-100G-001"
                                                          className={errors.variants?.[index]?.sku ? 'border-red-500 focus:border-red-500' : ''}
                                                      />
                                                      <FieldError error={errors.variants?.[index]?.sku} />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Weight (g)</label>
                                                      <Input
                                                          type="number"
                                                          value={variant.weight}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].weight = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="150"
                                                          className={errors.variants?.[index]?.weight ? 'border-red-500 focus:border-red-500' : ''}
                                                      />
                                                      <FieldError error={errors.variants?.[index]?.weight} />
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

                {/* Product Attributes */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Product Attributes</CardTitle>
                        <CardDescription>Set product characteristics and certifications</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {Object.entries(watch('attributes')).map(([key, value]) => (
                                <div
                                    key={key}
                                    className="flex items-center space-x-2">
                                    <Switch
                                        checked={value}
                                        onCheckedChange={(checked) => handleNestedInputChange('attributes', key, checked)}
                                    />
                                    <label className="text-sm text-gray-700 capitalize">{key.replace(/_/g, ' ')}</label>
                                </div>
                            ))}
                        </div>
                        <FieldError error={errors.attributes} />
                    </CardContent>
                </Card>

                {/* Key Benefits & Ingredients */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Key Benefits & Ingredients *</CardTitle>
                        <CardDescription>Highlight the main benefits and key ingredients</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Key Benefits */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Key Benefits *</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addArrayItem('keyBenefits', '')}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Benefit
                                </Button>
                            </div>
                            <FieldError error={errors.keyBenefits} />
                            <div className="space-y-2">
                                {Array.isArray(watch('keyBenefits'))
                                    ? watch('keyBenefits').map((benefit, index) => (
                                          <div
                                              key={index}
                                              className="flex gap-2">
                                              <div className="flex-1">
                                                  <Input
                                                      value={benefit}
                                                      onChange={(e) => handleArrayInputChange('keyBenefits', index, e.target.value)}
                                                      placeholder="e.g., Reduces fine lines and wrinkles"
                                                      className={errors.keyBenefits?.[index] ? 'border-red-500 focus:border-red-500' : ''}
                                                  />
                                                  <FieldError error={errors.keyBenefits?.[index]} />
                                              </div>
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

                        {/* Ingredients */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Ingredients *</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addArrayItem('ingredients', { name: '', purpose: '', concentration: '', featured: false })}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Ingredient
                                </Button>
                            </div>
                            <FieldError error={errors.ingredients} />
                            <div className="space-y-4">
                                {Array.isArray(watch('ingredients'))
                                    ? watch('ingredients').map((ingredient, index) => (
                                          <div
                                              key={index}
                                              className={`p-4 border rounded-lg ${
                                                  errors.ingredients?.[index] ? 'border-red-500 bg-red-50' : 'border-gray-200'
                                              }`}>
                                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Name *</label>
                                                      <Input
                                                          value={ingredient.name}
                                                          onChange={(e) => {
                                                              const newIngredients = [...watch('ingredients')]
                                                              newIngredients[index].name = e.target.value
                                                              handleInputChange('ingredients', newIngredients)
                                                          }}
                                                          placeholder="Hyaluronic Acid"
                                                          className={errors.ingredients?.[index]?.name ? 'border-red-500 focus:border-red-500' : ''}
                                                      />
                                                      <FieldError error={errors.ingredients?.[index]?.name} />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Purpose</label>
                                                      <Input
                                                          value={ingredient.purpose}
                                                          onChange={(e) => {
                                                              const newIngredients = [...watch('ingredients')]
                                                              newIngredients[index].purpose = e.target.value
                                                              handleInputChange('ingredients', newIngredients)
                                                          }}
                                                          placeholder="Deep hydration"
                                                          className={
                                                              errors.ingredients?.[index]?.purpose ? 'border-red-500 focus:border-red-500' : ''
                                                          }
                                                      />
                                                      <FieldError error={errors.ingredients?.[index]?.purpose} />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Concentration</label>
                                                      <Input
                                                          value={ingredient.concentration}
                                                          onChange={(e) => {
                                                              const newIngredients = [...watch('ingredients')]
                                                              newIngredients[index].concentration = e.target.value
                                                              handleInputChange('ingredients', newIngredients)
                                                          }}
                                                          placeholder="2%"
                                                          className={
                                                              errors.ingredients?.[index]?.concentration ? 'border-red-500 focus:border-red-500' : ''
                                                          }
                                                      />
                                                      <FieldError error={errors.ingredients?.[index]?.concentration} />
                                                  </div>
                                              </div>
                                              <div className="flex items-center justify-between mt-4">
                                                  <div className="flex items-center gap-2">
                                                      <Switch
                                                          checked={ingredient.featured}
                                                          onCheckedChange={(checked) => {
                                                              const newIngredients = [...watch('ingredients')]
                                                              newIngredients[index].featured = checked
                                                              handleInputChange('ingredients', newIngredients)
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

                {/* How to Use Instructions */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">How to Use *</CardTitle>
                        <CardDescription>Provide step-by-step usage instructions</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-700">Usage Steps *</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const newStep = { step: watch('howToUse').length + 1, instruction: '' }
                                        addArrayItem('howToUse', newStep)
                                    }}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Step
                                </Button>
                            </div>
                            <FieldError error={errors.howToUse} />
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
                                                      value={step.instruction}
                                                      onChange={(e) => {
                                                          const newSteps = [...watch('howToUse')]
                                                          newSteps[index].instruction = e.target.value
                                                          handleInputChange('howToUse', newSteps)
                                                      }}
                                                      placeholder="Enter step instruction"
                                                      className={errors.howToUse?.[index]?.instruction ? 'border-red-500 focus:border-red-500' : ''}
                                                  />
                                                  <FieldError error={errors.howToUse?.[index]?.instruction} />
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

                {/* FAQs */}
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
                                    onClick={() => addArrayItem('faqs', { question: '', answer: '', order: watch('faqs').length + 1 })}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add FAQ
                                </Button>
                            </div>
                            <FieldError error={errors.faqs} />
                            <div className="space-y-4">
                                {Array.isArray(watch('faqs'))
                                    ? watch('faqs').map((faq, index) => (
                                          <div
                                              key={index}
                                              className={`p-4 border rounded-lg space-y-3 ${
                                                  errors.faqs?.[index] ? 'border-red-500 bg-red-50' : 'border-gray-200'
                                              }`}>
                                              <div>
                                                  <label className="text-sm font-medium text-gray-700 mb-1 block">Question</label>
                                                  <Input
                                                      value={faq.question}
                                                      onChange={(e) => {
                                                          const newFaqs = [...watch('faqs')]
                                                          newFaqs[index].question = e.target.value
                                                          handleInputChange('faqs', newFaqs)
                                                      }}
                                                      placeholder="Enter FAQ question"
                                                      className={errors.faqs?.[index]?.question ? 'border-red-500 focus:border-red-500' : ''}
                                                  />
                                                  <FieldError error={errors.faqs?.[index]?.question} />
                                              </div>
                                              <div>
                                                  <label className="text-sm font-medium text-gray-700 mb-1 block">Answer</label>
                                                  <textarea
                                                      className={`w-full p-3 border rounded-md min-h-[80px] ${
                                                          errors.faqs?.[index]?.answer ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                                                      }`}
                                                      value={faq.answer}
                                                      onChange={(e) => {
                                                          const newFaqs = [...watch('faqs')]
                                                          newFaqs[index].answer = e.target.value
                                                          handleInputChange('faqs', newFaqs)
                                                      }}
                                                      placeholder="Enter FAQ answer"
                                                  />
                                                  <FieldError error={errors.faqs?.[index]?.answer} />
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

                {/* Product Status & Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Product Status & Settings</CardTitle>
                        <CardDescription>Configure product visibility and additional settings</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Status *</label>
                                <Select
                                    value={watch('status')}
                                    onValueChange={(value) => handleInputChange('status', value)}>
                                    <SelectTrigger className={errors.status ? 'border-red-500 focus:border-red-500' : ''}>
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
                                <FieldError error={errors.status} />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Badges</label>
                                <div className="flex flex-wrap gap-2">
                                    {badgeOptions.map((badge) => (
                                        <Badge
                                            key={badge}
                                            variant={watch('badges').includes(badge) ? 'default' : 'outline'}
                                            className={`cursor-pointer ${
                                                watch('badges').includes(badge) ? 'bg-teal-100 text-teal-700 border-teal-200' : 'hover:bg-gray-100'
                                            }`}
                                            onClick={() => {
                                                const newBadges = watch('badges').includes(badge)
                                                    ? watch('badges').filter((b) => b !== badge)
                                                    : [...watch('badges'), badge]
                                                handleInputChange('badges', newBadges)
                                            }}>
                                            {badge.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                                        </Badge>
                                    ))}
                                </div>
                                <FieldError error={errors.badges} />
                            </div>
                        </div>

                        {/* Shipping & Inventory Settings */}
                        <Separator />

                        <div className="space-y-6">
                            <h3 className="text-md font-semibold text-gray-900">Shipping Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Free Shipping Threshold (₹)</label>
                                    <Input
                                        type="number"
                                        value={watch('shipping.freeShippingThreshold')}
                                        onChange={(e) => handleNestedInputChange('shipping', 'freeShippingThreshold', parseInt(e.target.value) || 0)}
                                        placeholder="400"
                                        className={errors.shipping?.freeShippingThreshold ? 'border-red-500 focus:border-red-500' : ''}
                                    />
                                    <FieldError error={errors.shipping?.freeShippingThreshold} />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Product Weight (g)</label>
                                    <Input
                                        type="number"
                                        value={watch('shipping.weight')}
                                        onChange={(e) => handleNestedInputChange('shipping', 'weight', e.target.value)}
                                        placeholder="150"
                                        className={errors.shipping?.weight ? 'border-red-500 focus:border-red-500' : ''}
                                    />
                                    <FieldError error={errors.shipping?.weight} />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Dimensions (L×W×H cm)</label>
                                    <div className="flex gap-1">
                                        <div className="flex-1">
                                            <Input
                                                type="number"
                                                value={watch('shipping.dimensions.length')}
                                                onChange={(e) => {
                                                    const newDimensions = { ...watch('shipping.dimensions'), length: e.target.value }
                                                    handleNestedInputChange('shipping', 'dimensions', newDimensions)
                                                }}
                                                placeholder="L"
                                                className={`text-xs ${errors.shipping?.dimensions?.length ? 'border-red-500 focus:border-red-500' : ''}`}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <Input
                                                type="number"
                                                value={watch('shipping.dimensions.width')}
                                                onChange={(e) => {
                                                    const newDimensions = { ...watch('shipping.dimensions'), width: e.target.value }
                                                    handleNestedInputChange('shipping', 'dimensions', newDimensions)
                                                }}
                                                placeholder="W"
                                                className={`text-xs ${errors.shipping?.dimensions?.width ? 'border-red-500 focus:border-red-500' : ''}`}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <Input
                                                type="number"
                                                value={watch('shipping.dimensions.height')}
                                                onChange={(e) => {
                                                    const newDimensions = { ...watch('shipping.dimensions'), height: e.target.value }
                                                    handleNestedInputChange('shipping', 'dimensions', newDimensions)
                                                }}
                                                placeholder="H"
                                                className={`text-xs ${errors.shipping?.dimensions?.height ? 'border-red-500 focus:border-red-500' : ''}`}
                                            />
                                        </div>
                                    </div>
                                    <FieldError
                                        error={
                                            errors.shipping?.dimensions?.length ||
                                            errors.shipping?.dimensions?.width ||
                                            errors.shipping?.dimensions?.height
                                        }
                                    />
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
                                        value={watch('inventory.lowStockThreshold')}
                                        onChange={(e) => handleNestedInputChange('inventory', 'lowStockThreshold', parseInt(e.target.value) || 0)}
                                        placeholder="10"
                                        className={errors.inventory?.lowStockThreshold ? 'border-red-500 focus:border-red-500' : ''}
                                    />
                                    <FieldError error={errors.inventory?.lowStockThreshold} />
                                </div>
                            </div>
                        </div>

                        {/* Subscription Settings */}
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
                                            value={watch('subscription.discount')}
                                            onChange={(e) => handleNestedInputChange('subscription', 'discount', e.target.value)}
                                            placeholder="10"
                                            className={errors.subscription?.discount ? 'border-red-500 focus:border-red-500' : ''}
                                        />
                                        <FieldError error={errors.subscription?.discount} />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-2 block">Available Intervals</label>
                                        <div className="flex flex-wrap gap-2">
                                            {subscriptionIntervals.map((interval) => (
                                                <Badge
                                                    key={interval}
                                                    variant={watch('subscription.intervals').includes(interval) ? 'default' : 'outline'}
                                                    className={`cursor-pointer ${
                                                        watch('subscription.intervals').includes(interval)
                                                            ? 'bg-teal-100 text-teal-700 border-teal-200'
                                                            : 'hover:bg-gray-100'
                                                    }`}
                                                    onClick={() => {
                                                        const newIntervals = watch('subscription.intervals').includes(interval)
                                                            ? watch('subscription.intervals').filter((i) => i !== interval)
                                                            : [...watch('subscription.intervals'), interval]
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
                                    {allProductsData.data.products.map((product) => {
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

                {/* Form Actions */}
                <div className="flex items-center justify-between pt-6 border-t">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        asChild>
                        <Link href="/admin/products">Cancel</Link>
                    </Button>
                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={async () => {
                                const originalStatus = watch('status')
                                setValue('status', 'inactive')
                                await handleSubmitForm(getValues())
                                setValue('status', originalStatus)
                            }}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                            Save as Draft
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-teal-600 hover:bg-teal-700">
                            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Eye className="w-4 h-4 mr-2" />}
                            Publish Product
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}

