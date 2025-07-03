'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: {
            short: '',
            long: ''
        },
        category: '',
        subcategory: '',
        skinType: [],
        keyBenefits: [''],
        skinConcerns: [],
        basePrice: '',
        discountPercentage: '0',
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
        status: 'draft',
        badges: [],
        shipping: {
            freeShippingThreshold: '400',
            weight: '',
            dimensions: { length: '', width: '', height: '' }
        },
        inventory: {
            trackQuantity: true,
            continueSellingWhenOutOfStock: false,
            lowStockThreshold: '10'
        }
    })

    const [images, setImages] = useState([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }))
    }

    const handleNestedInputChange = (parent, field, value) => {
        setFormData((prev) => ({
            ...prev,
            [parent]: {
                ...prev[parent],
                [field]: value
            }
        }))
    }

    const handleArrayInputChange = (field, index, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: prev[field].map((item, i) => (i === index ? value : item))
        }))
    }

    const addArrayItem = (field, newItem) => {
        setFormData((prev) => ({
            ...prev,
            [field]: [...prev[field], newItem]
        }))
    }

    const removeArrayItem = (field, index) => {
        setFormData((prev) => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }))
    }

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files)

        if (files.length === 0) {
            return
        }

        const newImages = files.map((file) => {
            return {
                id: Date.now() + Math.random(),
                file,
                url: URL.createObjectURL(file),
                alt: '',
                isPrimary: images.length === 0,
                order: images.length + 1
            }
        })

        setImages((prev) => [...prev, ...newImages])
    }

    const removeImage = (id) => {
        setImages((prev) => prev.filter((img) => img.id !== id))
    }

    const setPrimaryImage = (id) => {
        setImages((prev) =>
            prev.map((img) => ({
                ...img,
                isPrimary: img.id === id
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

    const handleNameChange = (name) => {
        handleInputChange('name', name)
        if (!formData.slug) {
            handleInputChange('slug', generateSlug(name))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            // Validate required fields
            if (!formData.name || !formData.category || !formData.basePrice) {
                toast.error('Please fill in all required fields')
                setIsSubmitting(false)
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

                // Map uploaded images to the expected format
                uploadedImages = uploadResult.successful.map((upload, index) => ({
                    url: upload.url,
                    alt: images[upload.index]?.alt || formData.name,
                    isPrimary: upload.index === 0,
                    order: upload.index + 1
                }))
            }

            // Calculate variant prices
            const updatedVariants = formData.variants.map((variant) => ({
                ...variant,
                price: {
                    ...variant.price,
                    original: parseInt(variant.price.original) || parseInt(formData.basePrice),
                    discounted: variant.price.discounted
                        ? parseInt(variant.price.discounted)
                        : parseInt(formData.basePrice) - (parseInt(formData.basePrice) * parseInt(formData.discountPercentage)) / 100
                },
                stock: parseInt(variant.stock) || 0,
                weight: parseInt(variant.weight) || 0
            }))

            // Prepare the product data according to the API schema
            const productData = {
                ...formData,
                basePrice: parseInt(formData.basePrice),
                discountPercentage: parseInt(formData.discountPercentage),
                variants: updatedVariants,
                images: uploadedImages,
                keyIngredients: formData.ingredients.filter((ing) => ing.featured && ing.name).map((ing) => ing.name),
                shipping: {
                    ...formData.shipping,
                    freeShippingThreshold: parseInt(formData.shipping.freeShippingThreshold),
                    weight: parseInt(formData.shipping.weight) || 0,
                    dimensions: {
                        length: parseInt(formData.shipping.dimensions.length) || 0,
                        width: parseInt(formData.shipping.dimensions.width) || 0,
                        height: parseInt(formData.shipping.dimensions.height) || 0
                    }
                },
                inventory: {
                    ...formData.inventory,
                    lowStockThreshold: parseInt(formData.inventory.lowStockThreshold)
                }
            }

            // Create the product
            await createProductMutation.mutateAsync(productData)

            // Redirect to products list on success
            toast.success('Product created successfully!')
            router.push('/admin/products')
        } catch (error) {
            toast.error('Failed to create product. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const skinTypes = ['oily', 'dry', 'combination', 'sensitive', 'normal', 'mature']
    const categories = ['face-oil', 'serum', 'cleanser', 'moisturizer', 'toner', 'mask']
    const skinConcerns = ['aging', 'dryness', 'wrinkles', 'acne', 'dark-spots', 'sensitivity']
    const subscriptionIntervals = ['monthly', 'bi-monthly', 'quarterly']
    const badgeOptions = ['bestseller', 'new', 'premium', 'organic', 'editor-choice']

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
                onSubmit={handleSubmit}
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
                                    value={formData.name}
                                    onChange={(e) => handleNameChange(e.target.value)}
                                    placeholder="e.g., Pure Radiance Oil"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Slug *</label>
                                <Input
                                    value={formData.slug}
                                    onChange={(e) => handleInputChange('slug', e.target.value)}
                                    placeholder="e.g., pure-radiance-oil"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Short Description *</label>
                            <Input
                                value={formData.description.short}
                                onChange={(e) => handleNestedInputChange('description', 'short', e.target.value)}
                                placeholder="Brief product description"
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Long Description</label>
                            <textarea
                                className="w-full p-3 border border-gray-300 rounded-md min-h-[100px]"
                                value={formData.description.long}
                                onChange={(e) => handleNestedInputChange('description', 'long', e.target.value)}
                                placeholder="Detailed product description"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Category *</label>
                                <Select
                                    value={formData.category}
                                    onValueChange={(value) => handleInputChange('category', value)}>
                                    <SelectTrigger>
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
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Subcategory</label>
                                <Input
                                    value={formData.subcategory}
                                    onChange={(e) => handleInputChange('subcategory', e.target.value)}
                                    placeholder="e.g., anti-aging"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Skin Types</label>
                            <div className="flex flex-wrap gap-2">
                                {skinTypes.map((type) => (
                                    <Badge
                                        key={type}
                                        variant={formData.skinType.includes(type) ? 'default' : 'outline'}
                                        className={`cursor-pointer ${
                                            formData.skinType.includes(type) ? 'bg-teal-100 text-teal-700 border-teal-200' : 'hover:bg-gray-100'
                                        }`}
                                        onClick={() => {
                                            const newSkinTypes = formData.skinType.includes(type)
                                                ? formData.skinType.filter((t) => t !== type)
                                                : [...formData.skinType, type]
                                            handleInputChange('skinType', newSkinTypes)
                                        }}>
                                        {type}
                                    </Badge>
                                ))}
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
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {images.map((image) => (
                                        <div
                                            key={image.id}
                                            className="relative group">
                                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                                <img
                                                    src={image.url}
                                                    alt={image.alt || 'Product image'}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="absolute top-2 right-2 flex gap-1">
                                                {image.isPrimary && <Badge className="bg-teal-600 text-white text-xs">Primary</Badge>}
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    className="w-6 h-6 p-0"
                                                    onClick={() => removeImage(image.id)}>
                                                    <X className="w-3 h-3" />
                                                </Button>
                                            </div>
                                            {!image.isPrimary && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="absolute bottom-2 left-2 text-xs"
                                                    onClick={() => setPrimaryImage(image.id)}>
                                                    Set Primary
                                                </Button>
                                            )}
                                        </div>
                                    ))}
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
                                    value={formData.basePrice}
                                    onChange={(e) => handleInputChange('basePrice', e.target.value)}
                                    placeholder="499"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Discount Percentage (%)</label>
                                <Input
                                    type="number"
                                    value={formData.discountPercentage}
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
                                {formData.variants.map((variant, index) => (
                                    <div
                                        key={index}
                                        className="p-4 border border-gray-200 rounded-lg">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-700 mb-1 block">Size</label>
                                                <Input
                                                    value={variant.size}
                                                    onChange={(e) => {
                                                        const newVariants = [...formData.variants]
                                                        newVariants[index].size = e.target.value
                                                        handleInputChange('variants', newVariants)
                                                    }}
                                                    placeholder="100g"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-700 mb-1 block">Stock</label>
                                                <Input
                                                    type="number"
                                                    value={variant.stock}
                                                    onChange={(e) => {
                                                        const newVariants = [...formData.variants]
                                                        newVariants[index].stock = e.target.value
                                                        handleInputChange('variants', newVariants)
                                                    }}
                                                    placeholder="100"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-700 mb-1 block">SKU</label>
                                                <Input
                                                    value={variant.sku}
                                                    onChange={(e) => {
                                                        const newVariants = [...formData.variants]
                                                        newVariants[index].sku = e.target.value
                                                        handleInputChange('variants', newVariants)
                                                    }}
                                                    placeholder="PRO-100G-001"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between mt-4">
                                            <div className="flex items-center gap-2">
                                                <Switch
                                                    checked={variant.isDefault}
                                                    onCheckedChange={(checked) => {
                                                        const newVariants = formData.variants.map((v, i) => ({
                                                            ...v,
                                                            isDefault: i === index ? checked : false
                                                        }))
                                                        handleInputChange('variants', newVariants)
                                                    }}
                                                />
                                                <span className="text-sm text-gray-700">Default variant</span>
                                            </div>
                                            {formData.variants.length > 1 && (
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
                                ))}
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
                            {Object.entries(formData.attributes).map(([key, value]) => (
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
                                {formData.keyBenefits.map((benefit, index) => (
                                    <div
                                        key={index}
                                        className="flex gap-2">
                                        <Input
                                            value={benefit}
                                            onChange={(e) => handleArrayInputChange('keyBenefits', index, e.target.value)}
                                            placeholder="e.g., Reduces fine lines and wrinkles"
                                        />
                                        {formData.keyBenefits.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeArrayItem('keyBenefits', index)}>
                                                <X className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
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
                                {formData.ingredients.map((ingredient, index) => (
                                    <div
                                        key={index}
                                        className="p-4 border border-gray-200 rounded-lg">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-700 mb-1 block">Name</label>
                                                <Input
                                                    value={ingredient.name}
                                                    onChange={(e) => {
                                                        const newIngredients = [...formData.ingredients]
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
                                                        const newIngredients = [...formData.ingredients]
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
                                                        const newIngredients = [...formData.ingredients]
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
                                                        const newIngredients = [...formData.ingredients]
                                                        newIngredients[index].featured = checked
                                                        handleInputChange('ingredients', newIngredients)
                                                    }}
                                                />
                                                <span className="text-sm text-gray-700">Featured ingredient</span>
                                            </div>
                                            {formData.ingredients.length > 1 && (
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
                                ))}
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
                                    value={formData.status}
                                    onValueChange={(value) => handleInputChange('status', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Badges</label>
                                <div className="flex flex-wrap gap-2">
                                    {badgeOptions.map((badge) => (
                                        <Badge
                                            key={badge}
                                            variant={formData.badges.includes(badge) ? 'default' : 'outline'}
                                            className={`cursor-pointer ${
                                                formData.badges.includes(badge) ? 'bg-teal-100 text-teal-700 border-teal-200' : 'hover:bg-gray-100'
                                            }`}
                                            onClick={() => {
                                                const newBadges = formData.badges.includes(badge)
                                                    ? formData.badges.filter((b) => b !== badge)
                                                    : [...formData.badges, badge]
                                                handleInputChange('badges', newBadges)
                                            }}>
                                            {badge}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Subscription Settings */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={formData.subscription.available}
                                    onCheckedChange={(checked) => handleNestedInputChange('subscription', 'available', checked)}
                                />
                                <span className="text-sm font-medium text-gray-700">Enable Subscription</span>
                            </div>

                            {formData.subscription.available && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-2 block">Subscription Discount (%)</label>
                                        <Input
                                            type="number"
                                            value={formData.subscription.discount}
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
                                                    variant={formData.subscription.intervals.includes(interval) ? 'default' : 'outline'}
                                                    className={`cursor-pointer ${
                                                        formData.subscription.intervals.includes(interval)
                                                            ? 'bg-teal-100 text-teal-700 border-teal-200'
                                                            : 'hover:bg-gray-100'
                                                    }`}
                                                    onClick={() => {
                                                        const newIntervals = formData.subscription.intervals.includes(interval)
                                                            ? formData.subscription.intervals.filter((i) => i !== interval)
                                                            : [...formData.subscription.intervals, interval]
                                                        handleNestedInputChange('subscription', 'intervals', newIntervals)
                                                    }}>
                                                    {interval}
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
                            onClick={() => {
                                handleInputChange('status', 'draft')
                                handleSubmit(new Event('submit'))
                            }}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                            Save as Draft
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-teal-600 hover:bg-teal-700"
                            onClick={() => handleInputChange('status', 'active')}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Eye className="w-4 h-4 mr-2" />}
                            Publish Product
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}

