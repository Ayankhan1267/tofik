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
import { Upload, X, Plus, ArrowLeft, ImageIcon, Save, Eye, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useCreateProduct } from '@/hooks/useAdminProducts'
import { useUploadMultipleFiles } from '@/hooks/useUpload'

export default function AddProductPage() {
    const router = useRouter()
    const createProductMutation = useCreateProduct()
    const uploadFilesMutation = useUploadMultipleFiles()

    // --- react-hook-form setup ---
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        watch,
        getValues,
        trigger,
        control
    } = useForm({
        resolver: zodResolver(productSchema),
        mode: 'onTouched',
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
            }
        }
    })

    const [images, setImages] = useState([])

    useEffect(() => {
        setValue('images', images, { shouldValidate: true })
    }, [images, setValue])

    const handleInputChange = (field, value) => {
        setValue(field, value)
    }

    const handleNestedInputChange = (parent, field, value) => {
        setValue(`${parent}.${field}`, value)
    }

    const handleArrayInputChange = (field, index, value) => {
        const current = watch(field)
        // If the current value is not an array (e.g., incorrect state), reset it to an empty array first
        const prev = Array.isArray(current) ? current : []
        const updated = prev.map((item, i) => (i === index ? value : item))
        // If the array was initially empty (e.g., prev.length === 0), ensure we add the new item at the correct index
        if (updated.length === 0) {
            updated[index] = value
        }
        setValue(field, updated)
    }

    const addArrayItem = (field, newItem) => {
        const prev = watch(field) || []
        setValue(field, Array.isArray(prev) ? [...prev, newItem] : [newItem])
    }

    const removeArrayItem = (field, index) => {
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
        setValue(field, filtered)
    }

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files)

        if (files.length === 0) {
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

    const handleNameChange = (name) => {
        handleInputChange('name', name)
        if (!watch('slug')) {
            handleInputChange('slug', generateSlug(name))
        }
    }

    const handleSubmitForm = async (data) => {
        try {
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
            const updatedVariants = data.variants.map((variant) => ({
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

            // Filter and prepare ingredients
            const validIngredients = data.ingredients.filter((ing) => ing.name.trim())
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
                keyBenefits: data.keyBenefits.filter((benefit) => benefit.trim()),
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
                howToUse: data.howToUse.filter((step) => step.instruction.trim()),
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
                }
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
                                    {...register('name', { required: 'Product name is required' })}
                                    placeholder="e.g., Pure Radiance Oil"
                                    className={errors.name ? 'border-red-500' : ''}
                                />
                                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Slug *</label>
                                <Input
                                    {...register('slug', { required: 'Slug is required' })}
                                    placeholder="e.g., pure-radiance-oil"
                                    className={errors.slug ? 'border-red-500' : ''}
                                />
                                {errors.slug && <p className="text-xs text-red-600 mt-1">{errors.slug.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Short Description *</label>
                            <Input
                                {...register('description.short', { required: 'Short description is required' })}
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
                                    onValueChange={(value) => setValue('category', value, { shouldValidate: true })}>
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
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Skin Concerns</label>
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
                        </div>
                    </CardContent>
                </Card>

                {/* Product Images */}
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
                                                            {image.isPrimary && <Badge className="bg-teal-600 text-white text-xs">Primary</Badge>}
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
                                    value={watch('discountPercentage')}
                                    onChange={(e) => handleInputChange('discountPercentage', e.target.value)}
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
                                                          value={variant.size}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].size = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="100g"
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Original Price (₹)</label>
                                                      <Input
                                                          type="number"
                                                          value={variant.price.original}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].price.original = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="499"
                                                      />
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
                                                      />
                                                  </div>
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">Stock</label>
                                                      <Input
                                                          type="number"
                                                          value={variant.stock}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].stock = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="100"
                                                      />
                                                  </div>
                                              </div>
                                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                  <div>
                                                      <label className="text-sm font-medium text-gray-700 mb-1 block">SKU</label>
                                                      <Input
                                                          value={variant.sku}
                                                          onChange={(e) => {
                                                              const newVariants = [...watch('variants')]
                                                              newVariants[index].sku = e.target.value
                                                              handleInputChange('variants', newVariants)
                                                          }}
                                                          placeholder="PRO-100G-001"
                                                      />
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
                    </CardContent>
                </Card>

                {/* Key Benefits & Ingredients */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Key Benefits & Ingredients</CardTitle>
                        <CardDescription>Highlight the main benefits and key ingredients</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Key Benefits */}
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
                                                  value={benefit}
                                                  onChange={(e) => handleArrayInputChange('keyBenefits', index, e.target.value)}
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

                        {/* Ingredients */}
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
                                                          value={ingredient.name}
                                                          onChange={(e) => {
                                                              const newIngredients = [...watch('ingredients')]
                                                              newIngredients[index].name = e.target.value
                                                              handleInputChange('ingredients', newIngredients)
                                                          }}
                                                          placeholder="Hyaluronic Acid"
                                                      />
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
                                                      />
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
                                                      />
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
                                        const newStep = { step: watch('howToUse').length + 1, instruction: '' }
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
                                                      value={step.instruction}
                                                      onChange={(e) => {
                                                          const newSteps = [...watch('howToUse')]
                                                          newSteps[index].instruction = e.target.value
                                                          handleInputChange('howToUse', newSteps)
                                                      }}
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
                            <div className="space-y-4">
                                {Array.isArray(watch('faqs'))
                                    ? watch('faqs').map((faq, index) => (
                                          <div
                                              key={index}
                                              className="p-4 border border-gray-200 rounded-lg space-y-3">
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
                                                  />
                                              </div>
                                              <div>
                                                  <label className="text-sm font-medium text-gray-700 mb-1 block">Answer</label>
                                                  <textarea
                                                      className="w-full p-3 border border-gray-300 rounded-md min-h-[80px]"
                                                      value={faq.answer}
                                                      onChange={(e) => {
                                                          const newFaqs = [...watch('faqs')]
                                                          newFaqs[index].answer = e.target.value
                                                          handleInputChange('faqs', newFaqs)
                                                      }}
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

                {/* Product Status & Settings */}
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
                                    onValueChange={(value) => handleInputChange('status', value)}>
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
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Product Weight (g)</label>
                                    <Input
                                        type="number"
                                        value={watch('shipping.weight')}
                                        onChange={(e) => handleNestedInputChange('shipping', 'weight', e.target.value)}
                                        placeholder="150"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-2 block">Dimensions (L×W×H cm)</label>
                                    <div className="flex gap-1">
                                        <Input
                                            type="number"
                                            value={watch('shipping.dimensions.length')}
                                            onChange={(e) => {
                                                const newDimensions = { ...watch('shipping.dimensions'), length: e.target.value }
                                                handleNestedInputChange('shipping', 'dimensions', newDimensions)
                                            }}
                                            placeholder="L"
                                            className="text-xs"
                                        />
                                        <Input
                                            type="number"
                                            value={watch('shipping.dimensions.width')}
                                            onChange={(e) => {
                                                const newDimensions = { ...watch('shipping.dimensions'), width: e.target.value }
                                                handleNestedInputChange('shipping', 'dimensions', newDimensions)
                                            }}
                                            placeholder="W"
                                            className="text-xs"
                                        />
                                        <Input
                                            type="number"
                                            value={watch('shipping.dimensions.height')}
                                            onChange={(e) => {
                                                const newDimensions = { ...watch('shipping.dimensions'), height: e.target.value }
                                                handleNestedInputChange('shipping', 'dimensions', newDimensions)
                                            }}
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
                                        value={watch('inventory.lowStockThreshold')}
                                        onChange={(e) => handleNestedInputChange('inventory', 'lowStockThreshold', parseInt(e.target.value) || 0)}
                                        placeholder="10"
                                    />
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
                                        />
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

