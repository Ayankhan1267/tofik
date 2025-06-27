'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { Search, Plus, Filter, MoreHorizontal, Edit, Eye, Trash2, FolderTree, TrendingUp, Package, Tag } from 'lucide-react'
import { toast } from 'sonner'

// Mock categories data
const mockCategories = [
    {
        id: '1',
        name: 'Face Oil',
        slug: 'face-oil',
        description: 'Luxurious face oils for various skin types',
        status: 'active',
        productCount: 12,
        subcategories: ['anti-aging', 'hydrating', 'brightening'],
        createdAt: '2024-01-15',
        image: '/images/category-face-oil.jpg'
    },
    {
        id: '2',
        name: 'Serum',
        slug: 'serum',
        description: 'Concentrated serums for targeted skin concerns',
        status: 'active',
        productCount: 18,
        subcategories: ['vitamin-c', 'hyaluronic-acid', 'retinol'],
        createdAt: '2024-01-10',
        image: '/images/category-serum.jpg'
    },
    {
        id: '3',
        name: 'Cleanser',
        slug: 'cleanser',
        description: 'Gentle cleansers for daily skincare routine',
        status: 'active',
        productCount: 8,
        subcategories: ['gel', 'foam', 'oil-based'],
        createdAt: '2024-01-20',
        image: '/images/category-cleanser.jpg'
    },
    {
        id: '4',
        name: 'Moisturizer',
        slug: 'moisturizer',
        description: 'Hydrating moisturizers for all skin types',
        status: 'active',
        productCount: 15,
        subcategories: ['day-cream', 'night-cream', 'gel-moisturizer'],
        createdAt: '2024-01-12',
        image: '/images/category-moisturizer.jpg'
    },
    {
        id: '5',
        name: 'Toner',
        slug: 'toner',
        description: 'Balancing toners for healthy skin',
        status: 'inactive',
        productCount: 3,
        subcategories: ['alcohol-free', 'exfoliating'],
        createdAt: '2024-01-08',
        image: '/images/category-toner.jpg'
    }
]

export default function CategoriesPage() {
    const [categories, setCategories] = useState(mockCategories)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        status: 'active',
        subcategories: ['']
    })

    const filteredCategories = categories.filter((category) => {
        const matchesSearch =
            category.name.toLowerCase().includes(searchTerm.toLowerCase()) || category.description.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === 'all' || category.status === statusFilter

        return matchesSearch && matchesStatus
    })

    const getStatusBadge = (status) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-100 text-green-700">Active</Badge>
            case 'inactive':
                return <Badge className="bg-red-100 text-red-700">Inactive</Badge>
            default:
                return <Badge variant="secondary">{status}</Badge>
        }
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
        setFormData((prev) => ({
            ...prev,
            name,
            slug: generateSlug(name)
        }))
    }

    const handleSubcategoryChange = (index, value) => {
        const newSubcategories = [...formData.subcategories]
        newSubcategories[index] = value
        setFormData((prev) => ({
            ...prev,
            subcategories: newSubcategories
        }))
    }

    const addSubcategory = () => {
        setFormData((prev) => ({
            ...prev,
            subcategories: [...prev.subcategories, '']
        }))
    }

    const removeSubcategory = (index) => {
        if (formData.subcategories.length > 1) {
            const newSubcategories = formData.subcategories.filter((_, i) => i !== index)
            setFormData((prev) => ({
                ...prev,
                subcategories: newSubcategories
            }))
        }
    }

    const resetForm = () => {
        setFormData({
            name: '',
            slug: '',
            description: '',
            status: 'active',
            subcategories: ['']
        })
    }

    const handleAdd = () => {
        const newCategory = {
            id: Date.now().toString(),
            ...formData,
            productCount: 0,
            createdAt: new Date().toISOString().split('T')[0],
            image: '/images/category-default.jpg'
        }
        setCategories((prev) => [...prev, newCategory])
        setIsAddDialogOpen(false)
        resetForm()
        toast.success('Category added successfully!')
    }

    const handleEdit = () => {
        setCategories((prev) => prev.map((cat) => (cat.id === editingCategory.id ? { ...editingCategory, ...formData } : cat)))
        setIsEditDialogOpen(false)
        setEditingCategory(null)
        resetForm()
        toast.success('Category updated successfully!')
    }

    const openEditDialog = (category) => {
        setEditingCategory(category)
        setFormData({
            name: category.name,
            slug: category.slug,
            description: category.description,
            status: category.status,
            subcategories: category.subcategories
        })
        setIsEditDialogOpen(true)
    }

    const handleDelete = (categoryId) => {
        setCategories((prev) => prev.filter((cat) => cat.id !== categoryId))
        toast.success('Category deleted successfully!')
    }

    const toggleStatus = (categoryId) => {
        setCategories((prev) =>
            prev.map((cat) => (cat.id === categoryId ? { ...cat, status: cat.status === 'active' ? 'inactive' : 'active' } : cat))
        )
        toast.success('Category status updated!')
    }

    const totalProducts = categories.reduce((sum, cat) => sum + cat.productCount, 0)
    const activeCategories = categories.filter((cat) => cat.status === 'active').length

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
                    <p className="text-gray-600 mt-2">Organize your products into categories</p>
                </div>
                <Dialog
                    open={isAddDialogOpen}
                    onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button
                            className="bg-teal-600 hover:bg-teal-700"
                            onClick={resetForm}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Category
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Add New Category</DialogTitle>
                            <DialogDescription>Create a new product category to organize your inventory.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Category Name *</label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => handleNameChange(e.target.value)}
                                    placeholder="e.g., Face Oil"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Slug</label>
                                <Input
                                    value={formData.slug}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                                    placeholder="e.g., face-oil"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Description</label>
                                <textarea
                                    className="w-full p-3 border border-gray-300 rounded-md min-h-[80px]"
                                    value={formData.description}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                                    placeholder="Brief description of the category"
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-medium text-gray-700">Subcategories</label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addSubcategory}>
                                        <Plus className="w-3 h-3" />
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    {formData.subcategories.map((sub, index) => (
                                        <div
                                            key={index}
                                            className="flex gap-2">
                                            <Input
                                                value={sub}
                                                onChange={(e) => handleSubcategoryChange(index, e.target.value)}
                                                placeholder="e.g., anti-aging"
                                            />
                                            {formData.subcategories.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => removeSubcategory(index)}>
                                                    <Trash2 className="w-3 h-3" />
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    checked={formData.status === 'active'}
                                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, status: checked ? 'active' : 'inactive' }))}
                                />
                                <label className="text-sm text-gray-700">Active</label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setIsAddDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                onClick={handleAdd}
                                className="bg-teal-600 hover:bg-teal-700"
                                disabled={!formData.name.trim()}>
                                Add Category
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Categories</p>
                                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
                            </div>
                            <FolderTree className="h-8 w-8 text-teal-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Active Categories</p>
                                <p className="text-2xl font-bold text-gray-900">{activeCategories}</p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Products</p>
                                <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
                            </div>
                            <Package className="h-8 w-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Avg Products</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {categories.length > 0 ? Math.round(totalProducts / categories.length) : 0}
                                </p>
                            </div>
                            <Tag className="h-8 w-8 text-purple-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search categories..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline">
                                    <Filter className="w-4 h-4 mr-2" />
                                    Status: {statusFilter === 'all' ? 'All' : statusFilter}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => setStatusFilter('all')}>All Status</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setStatusFilter('active')}>Active</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>Inactive</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Category</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Products</TableHead>
                                <TableHead>Subcategories</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredCategories.map((category) => (
                                <TableRow key={category.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                                                <FolderTree className="w-6 h-6 text-teal-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{category.name}</p>
                                                <p className="text-sm text-gray-500">{category.slug}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <p className="text-sm text-gray-600 max-w-xs truncate">{category.description}</p>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-medium text-gray-900">{category.productCount}</span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {category.subcategories.slice(0, 2).map((sub) => (
                                                <Badge
                                                    key={sub}
                                                    variant="secondary"
                                                    className="text-xs">
                                                    {sub}
                                                </Badge>
                                            ))}
                                            {category.subcategories.length > 2 && (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs">
                                                    +{category.subcategories.length - 2}
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(category.status)}</TableCell>
                                    <TableCell>
                                        <span className="text-sm text-gray-600">{category.createdAt}</span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={() => openEditDialog(category)}>
                                                    <Edit className="w-4 h-4 mr-2" />
                                                    Edit Category
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => toggleStatus(category.id)}>
                                                    <Eye className="w-4 h-4 mr-2" />
                                                    {category.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-red-600"
                                                    onClick={() => handleDelete(category.id)}
                                                    disabled={category.productCount > 0}>
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Delete Category
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {filteredCategories.length === 0 && (
                        <div className="text-center py-12">
                            <FolderTree className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
                            <p className="text-gray-500 mb-4">
                                {searchTerm || statusFilter !== 'all'
                                    ? 'Try adjusting your search or filters'
                                    : 'Get started by creating your first category'}
                            </p>
                            <Button
                                className="bg-teal-600 hover:bg-teal-700"
                                onClick={() => setIsAddDialogOpen(true)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Category
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Category</DialogTitle>
                        <DialogDescription>Update the category information.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Category Name *</label>
                            <Input
                                value={formData.name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                placeholder="e.g., Face Oil"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Slug</label>
                            <Input
                                value={formData.slug}
                                onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                                placeholder="e.g., face-oil"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Description</label>
                            <textarea
                                className="w-full p-3 border border-gray-300 rounded-md min-h-[80px]"
                                value={formData.description}
                                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                                placeholder="Brief description of the category"
                            />
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm font-medium text-gray-700">Subcategories</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addSubcategory}>
                                    <Plus className="w-3 h-3" />
                                </Button>
                            </div>
                            <div className="space-y-2">
                                {formData.subcategories.map((sub, index) => (
                                    <div
                                        key={index}
                                        className="flex gap-2">
                                        <Input
                                            value={sub}
                                            onChange={(e) => handleSubcategoryChange(index, e.target.value)}
                                            placeholder="e.g., anti-aging"
                                        />
                                        {formData.subcategories.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeSubcategory(index)}>
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch
                                checked={formData.status === 'active'}
                                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, status: checked ? 'active' : 'inactive' }))}
                            />
                            <label className="text-sm text-gray-700">Active</label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleEdit}
                            className="bg-teal-600 hover:bg-teal-700"
                            disabled={!formData.name.trim()}>
                            Update Category
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
