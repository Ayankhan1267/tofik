'use client'

import { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { PlusCircle } from 'lucide-react'
import ProductSearchDialog from './ProductSearchDialog'

export default function AddRoutineStepDialog({ open, onOpenChange, onSaveStep, routineType, editingStep }) {
    const [stepType, setStepType] = useState('')
    const [description, setDescription] = useState('')
    const [product, setProduct] = useState(null)
    const [isProductSearchOpen, setIsProductSearchOpen] = useState(false)

    const isEditing = !!editingStep;

    useEffect(() => {
        if (open) {
            if (isEditing) {
                setStepType(editingStep.productType || '');
                setDescription(editingStep.description || '');
                setProduct(editingStep.recommendedProduct || null);
            } else {
                // Reset for new step
                setStepType('');
                setDescription('');
                setProduct(null);
            }
        }
    }, [open, editingStep, isEditing]);

    const handleSave = () => {
        if (!stepType || !description) {
            // Basic validation
            return;
        }
        const stepData = {
            productType: stepType,
            description,
            recommendedProduct: product
        }
        onSaveStep(routineType, stepData);
        onOpenChange(false);
    }

    const handleProductSelect = (selectedProduct) => {
        setProduct(selectedProduct)
    }

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Edit Step' : 'Add New Step'}</DialogTitle>
                        <DialogDescription>
                            {isEditing ? 'Update the details for this step.' : `Add a new step to the ${routineType} routine.`}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="step-name" className="text-right">
                                Step Name
                            </Label>
                            <Input
                                id="step-name"
                                value={stepType}
                                onChange={(e) => setStepType(e.target.value)}
                                className="col-span-3"
                                placeholder="e.g., Cleanser, Serum"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="description" className="text-right">
                                Description
                            </Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="col-span-3"
                                placeholder="e.g., Apply a pea-sized amount..."
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">
                                Product
                            </Label>
                            <div className="col-span-3">
                                <div className="flex items-center justify-between rounded-md border border-gray-200 p-2">
                                    <p className="text-sm text-gray-500 truncate pr-2">
                                        {product ? product.name : 'No product selected'}
                                    </p>
                                    <Button size="icon" variant="ghost" onClick={() => setIsProductSearchOpen(true)}>
                                        <PlusCircle className="h-5 w-5 text-teal-600"/>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button onClick={handleSave}>{isEditing ? 'Update Step' : 'Save Step'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ProductSearchDialog 
                open={isProductSearchOpen}
                onOpenChange={setIsProductSearchOpen}
                onProductSelect={handleProductSelect}
            />
        </>
    )
}
