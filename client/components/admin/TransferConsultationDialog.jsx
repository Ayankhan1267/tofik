'use client'

import React, { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command'
import { Button } from '@/components/ui/button'
import { useSpecialists } from '@/hooks/useSpecialists'
import { useTransferConsultation } from '@/hooks/useConsultations'
import { Loader2, Check, User, Mail, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TransferConsultationDialog({ open, onOpenChange, consultationId, currentSpecialistId }) {
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [page, setPage] = useState(1)
    const [selectedSpecialistId, setSelectedSpecialistId] = useState('')
    const limit = 20 // Increased limit for better usability

    const transferMutation = useTransferConsultation()

    // Debounce search
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm)
            setPage(1)
        }, 500)
        return () => clearTimeout(handler)
    }, [searchTerm])

    const { data: specialistsData, isLoading: isLoadingSpecialists, refetch } = useSpecialists({
        isActive: true,
        search: debouncedSearch || undefined,
        page,
        limit
    })

    const specialists = specialistsData?.specialists || []
    const pagination = specialistsData?.pagination || {}
    
    // Filter out the current specialist if they are in the current page
    const availableSpecialists = specialists.filter(s => s._id !== currentSpecialistId)

    const handleTransfer = async () => {
        if (!selectedSpecialistId) return

        try {
            await transferMutation.mutateAsync({
                consultationId,
                specialistId: selectedSpecialistId
            })
            handleClose()
        } catch (err) {
            // Error handled by hook
        }
    }

    const handleClose = () => {
        onOpenChange(false)
        setSelectedSpecialistId('')
        setSearchTerm('')
        setPage(1)
    }

    return (
        <Dialog open={open} onOpenChange={(val) => !val ? handleClose() : onOpenChange(val)}>
            <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden gap-0">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                         Transfer Consultation
                    </DialogTitle>
                </DialogHeader>

                <div className="px-6 py-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            className="flex h-11 w-full rounded-md border border-input bg-transparent pl-10 pr-3 py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Search specialist by name, email or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="px-6 py-2 min-h-[300px]">
                    {isLoadingSpecialists ? (
                        <div className="flex flex-col items-center justify-center h-[280px] space-y-2">
                            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                            <p className="text-sm text-gray-500">Loading specialists...</p>
                        </div>
                    ) : availableSpecialists.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[280px] text-gray-500">
                             <User className="h-10 w-10 mb-2 opacity-20" />
                             <p>No specialists found</p>
                        </div>
                    ) : (
                        <div className="space-y-2 h-[280px] overflow-y-auto pr-1">
                            {availableSpecialists.map((specialist) => (
                                <div
                                    key={specialist._id}
                                    onClick={() => setSelectedSpecialistId(specialist._id)}
                                    className={cn(
                                        "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                                        selectedSpecialistId === specialist._id 
                                            ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600" 
                                            : "hover:border-gray-300 hover:bg-gray-50 border-transparent bg-gray-50/50"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "h-10 w-10 rounded-full flex items-center justify-center text-white font-bold",
                                            selectedSpecialistId === specialist._id ? "bg-teal-600" : "bg-gray-300"
                                        )}>
                                            {specialist.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{specialist.name}</p>
                                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                                <Mail className="h-3 w-3" />
                                                {specialist.email}
                                            </p>
                                        </div>
                                    </div>
                                    {selectedSpecialistId === specialist._id && (
                                        <Check className="h-5 w-5 text-teal-600" />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className="px-6 py-3 border-t flex items-center justify-between bg-gray-50/50">
                        <p className="text-xs text-gray-500">
                            Page {page} of {pagination.pages}
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1 || isLoadingSpecialists}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                                disabled={page === pagination.pages || isLoadingSpecialists}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}

                <DialogFooter className="p-6 pt-4 border-t">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        disabled={transferMutation.isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleTransfer}
                        className="bg-teal-600 hover:bg-teal-700 text-white"
                        disabled={!selectedSpecialistId || transferMutation.isLoading}
                    >
                        {transferMutation.isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Transferring...
                            </>
                        ) : (
                            'Confirm Transfer'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
