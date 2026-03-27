'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { X, PlusCircle, Trash2, Loader2, Pencil } from 'lucide-react'
import AddRoutineStepDialog from './AddRoutineStepDialog'
import AIAnalysisDisplay from './AIAnalysisDisplay'
import { useUpdateSkinProfileData, useUpdateSkinProfileRoutine } from '@/hooks/useConsultations'
import { toast } from 'sonner'

// A single editable row for a skin detail
function SkinDetailRow({ detailKey, value, onUpdate, onRemove, isKeyEditable = false }) {
    // This component remains largely the same but will now receive a prop to control key-editability
    const handleValueChange = (e) => {
        onUpdate(detailKey, e.target.value);
    };

    const handleKeyChange = (e) => {
        // This is for custom fields, we pass the old key to identify and the new key to update
        onUpdate(detailKey, value, e.target.value);
    };

    return (
        <div className="grid grid-cols-3 gap-4 items-center">
            <div className="col-span-1">
                {isKeyEditable ? (
                    <Input
                        type="text"
                        value={detailKey}
                        onChange={(e) => handleKeyChange(e)}
                        placeholder="Detail Type"
                        className="font-semibold"
                    />
                ) : (
                    <Label className="font-semibold capitalize">{detailKey.replace(/([A-Z])/g, ' ')}</Label>
                )}
            </div>
            <div className="col-span-2 flex items-center gap-2">
                <Textarea
                    value={Array.isArray(value) ? value.join(', ') : value || ''}
                    onChange={handleValueChange}
                    placeholder="Detail Value"
                />
                <Button variant="ghost" size="icon" onClick={() => onRemove(detailKey)} className="text-red-500">
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}

// A single step in a routine
function RoutineStep({ step, onRemove, onEdit }) {
    return (
        <div className="rounded-md border p-4 relative pr-20">
            <p className="font-semibold text-md">{step.productType}</p>
            <p className="text-sm text-gray-600 mt-1">{step.description}</p>
            {step.recommendedProduct && (
                <div className="text-xs text-gray-500 mt-2">
                    Recommended: <span className="font-medium">{step.recommendedProduct.name}</span>
                </div>
            )}
            <div className="absolute top-2 right-2 flex gap-1">
                 <Button variant="ghost" size="icon" onClick={onEdit} className="text-blue-600 hover:text-blue-800">
                    <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={onRemove} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}

export default function UpdateSkinProfile({ skinProfile }) {
    const predefinedKeys = [
        'skinType',
        'skinConcerns',
        'currentSkincare',
        'allergies',
        'skinGoals',
        'diet',
        'waterIntake',
        'stressLevel',
        'junkIntake',
        'sugarIntake',
    ]

    const getInitialStates = () => {
        const specialistData = skinProfile?.specialistUpdatedData || {}
        const initialSkinData = {}
        const initialCustomFields = []

        // New format is { customFields: [...] }. Old format is { key: value, customFields: [...] }.
        if (specialistData.customFields && Array.isArray(specialistData.customFields) && Object.keys(specialistData).length === 1) {
            // New format processing: Only a customFields key exists
            specialistData.customFields.forEach(field => {
                if (predefinedKeys.includes(field.key)) {
                    initialSkinData[field.key] = field.value
                } else {
                    initialCustomFields.push({
                        id: field._id || field.id || Date.now() + Math.random(),
                        key: field.key,
                        value: field.value,
                    })
                }
            })
        } else {
            // Backward compatibility for old format
            for (const key in specialistData) {
                if (Object.prototype.hasOwnProperty.call(specialistData, key)) {
                    if (['updatedAt', 'updatedBy', '_id', '__v'].includes(key)) continue

                    if (key === 'customFields' && Array.isArray(specialistData[key])) {
                        initialCustomFields.push(
                            ...specialistData[key].map(f => ({
                                ...f,
                                id: f._id || f.id || Date.now() + Math.random(),
                            }))
                        )
                    } else if (predefinedKeys.includes(key)) {
                        initialSkinData[key] = specialistData[key]
                    } else if (key !== 'customFields') {
                        initialCustomFields.push({
                            id: Date.now() + Math.random(),
                            key: key,
                            value: specialistData[key],
                        })
                    }
                }
            }
        }

        if (
            initialSkinData.skinConcerns &&
            Array.isArray(initialSkinData.skinConcerns) &&
            initialSkinData.skinConcerns.length === 0
        ) {
            delete initialSkinData.skinConcerns
        }

        return { initialSkinData, initialCustomFields }
    }

    const getInitialRoutines = () => {
        if (skinProfile?.skinRoutine) {
            return {
                morning: skinProfile.skinRoutine.morning || [],
                evening: skinProfile.skinRoutine.evening || [],
                night: skinProfile.skinRoutine.night || [],
            }
        }
        return { morning: [], evening: [], night: [] }
    }

    const { initialSkinData, initialCustomFields } = getInitialStates()
    const [skinData, setSkinData] = useState(initialSkinData)
    const [customFields, setCustomFields] = useState(initialCustomFields)
    const [routines, setRoutines] = useState(getInitialRoutines())
    // --- END: FIX FOR HYDRATION ERROR ---

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [selectedRoutine, setSelectedRoutine] = useState('morning')
    const [editingStep, setEditingStep] = useState(null) // State to hold the step being edited

    const updateDataMutation = useUpdateSkinProfileData()
    const updateRoutineMutation = useUpdateSkinProfileRoutine()

    const handleSkinDataUpdate = (key, newValue) => {
        setSkinData(prevData => ({ ...prevData, [key]: newValue }))
    }

    const handleRemoveDetail = keyToRemove => {
        setSkinData(prevData => {
            const newData = { ...prevData }
            delete newData[keyToRemove]
            return newData
        })
    }

    const handleAddDetail = () => {
        setCustomFields(prev => [...prev, { id: Date.now(), key: '', value: '' }])
    }

    const handleCustomFieldUpdate = (id, newKey, newValue) => {
        setCustomFields(prev =>
            prev.map(field => {
                if (field.id === id) {
                    return { ...field, key: newKey, value: newValue }
                }
                return field
            })
        )
    }

    const handleRemoveCustomField = id => {
        setCustomFields(prev => prev.filter(field => field.id !== id))
    }

    const handleOpenAddDialog = routineType => {
        setEditingStep(null)
        setSelectedRoutine(routineType)
        setIsDialogOpen(true)
    }

    const handleOpenEditDialog = (routineType, stepToEdit) => {
        setEditingStep(stepToEdit)
        setSelectedRoutine(routineType)
        setIsDialogOpen(true)
    }

    const handleSaveStep = (routineType, stepData) => {
        setRoutines(prevRoutines => {
            const routine = [...prevRoutines[routineType]]
            if (editingStep) {
                // Update existing step
                const index = routine.findIndex(s => s.step === editingStep.step)
                if (index !== -1) {
                    routine[index] = { ...editingStep, ...stepData }
                }
            } else {
                // Add new step
                routine.push({ ...stepData, step: Date.now() }) // Use temporary ID
            }
            return { ...prevRoutines, [routineType]: routine }
        })
        setEditingStep(null)
    }

    const handleRemoveStep = (routineType, stepId) => {
        setRoutines(prevRoutines => ({
            ...prevRoutines,
            [routineType]: prevRoutines[routineType].filter(step => step.step !== stepId),
        }))
    }

    const handleSaveChanges = async () => {
        const skinProfileId = skinProfile?._id
        if (!skinProfileId) {
            toast.error('Skin profile ID not found.')
            return
        }

        const combinedFields = []

        // From skinData
        for (const key in skinData) {
            if (Object.prototype.hasOwnProperty.call(skinData, key)) {
                combinedFields.push({ key, value: skinData[key] })
            }
        }

        // From customFields
        customFields.forEach(field => {
            if (field.key) {
                // Only add if key is not empty
                combinedFields.push({ key: field.key, value: field.value })
            }
        })

        const skinDataPayload = { customFields: combinedFields }

        const sanitize = routine =>
            routine.map((step, index) => ({
                step: index + 1,
                productType: step.productType,
                description: step.description,
                recommendedProduct: step.recommendedProduct?._id || step.recommendedProduct || null,
            }))

        const sanitizedRoutines = {
            morning: sanitize(routines.morning),
            evening: sanitize(routines.evening),
            night: sanitize(routines.night),
        }

        try {
            await Promise.all([
                updateDataMutation.mutateAsync({ skinProfileId, data: skinDataPayload }),
                updateRoutineMutation.mutateAsync({ skinProfileId, routineData: sanitizedRoutines }),
            ])
            toast.success('Profile updated successfully!')
        } catch (error) {
            console.error('Failed to update profile:', error)
            toast.error(error.message || 'Failed to update profile.')
        }
    }

    const isSaving = updateDataMutation.isPending || updateRoutineMutation.isPending;

    const renderRoutineContent = (routineType) => {
        const steps = routines[routineType]
        return (
            <div className="space-y-4 pt-4">
                {steps.length === 0 ? (
                     <p className="text-sm text-center text-gray-500 py-4">No steps added yet.</p>
                ) : (
                    steps.map((step, index) => (
                        <RoutineStep 
                            key={step.step || `step-${index}`}
                            step={step}
                            onRemove={() => handleRemoveStep(routineType, step.step)}
                            onEdit={() => handleOpenEditDialog(routineType, step)}
                        />
                    ))
                )}
                <Button variant="outline" className="mt-4 w-full" onClick={() => handleOpenAddDialog(routineType)}>
                    <PlusCircle className="mr-2 h-4 w-4"/>
                    Add Step
                </Button>
            </div>
        )
    }
    
    return (
        <div className="space-y-8 mt-8">
            {/* Display for AI Generated data - Read Only */}
            <AIAnalysisDisplay
                aiData={skinProfile?.aiExtractedData}
                aiRecommendations={skinProfile?.aiRecommendations}
                cameraAnalysis={skinProfile?.cameraAnalysis}
                userQuizData={skinProfile?.userQuizData}
            />

            <Card>
                <CardHeader>
                    <CardTitle>Scheduled Routine</CardTitle>
                    <CardDescription>
                        Create and manage the skincare routine for this patient.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="morning">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="morning">Morning</TabsTrigger>
                            <TabsTrigger value="evening">Evening</TabsTrigger>
                            <TabsTrigger value="night">Night</TabsTrigger>
                        </TabsList>
                        <TabsContent value="morning">{renderRoutineContent('morning')}</TabsContent>
                        <TabsContent value="evening">{renderRoutineContent('evening')}</TabsContent>
                        <TabsContent value="night">{renderRoutineContent('night')}</TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Update Skin Details</CardTitle>
                    <CardDescription>
                        Update and manage the patient's skin profile details.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {Object.entries(skinData).map(([key, value]) => (
                        <SkinDetailRow 
                            key={key}
                            detailKey={key}
                            value={value}
                            onUpdate={(k, v) => handleSkinDataUpdate(k, v)}
                            onRemove={handleRemoveDetail}
                            isKeyEditable={false}
                        />
                    ))}
                    <hr/>
                    {customFields.map((field, index) => (
                         <SkinDetailRow 
                            key={field.id}
                            detailKey={field.key}
                            value={field.value}
                            onUpdate={(oldKey, newValue, newKey) => handleCustomFieldUpdate(field.id, newKey || oldKey, newValue)}
                            onRemove={() => handleRemoveCustomField(field.id)}
                            isKeyEditable={true}
                        />
                    ))}
                    <div className="pt-4">
                        <Button variant="outline" onClick={handleAddDetail}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add New Detail
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
                <Button variant="outline" disabled={isSaving}>Cancel</Button>
                <Button onClick={handleSaveChanges} disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>

            <AddRoutineStepDialog 
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onSaveStep={handleSaveStep}
                routineType={selectedRoutine}
                editingStep={editingStep}
            />
        </div>
    )
}

