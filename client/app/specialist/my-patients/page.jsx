'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useMyConsultations } from '@/hooks/useConsultations'
import { Users, Download, Loader2 } from 'lucide-react'
import generateSpecialistSkinProfilePDF from '@/components/specialist/SpecialistSkinProfilePDF'
import { consultationService } from '@/services/consultationService'
import { toast } from 'sonner'

export default function MyPatientsPage() {
    const router = useRouter()
    const [page, setPage] = useState(1)
    const [isDownloadingId, setIsDownloadingId] = useState(null)
    const limit = 10

    const { data, isLoading } = useMyConsultations({
        page,
        limit,
        status: 'completed'
    })

    const consultations = data?.consultations || []
    const pagination = data?.pagination || {}

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const handleUpdateClick = (consultationId) => {
        router.push(`/specialist/my-patients/${consultationId}`)
    }

    const handleDownloadPDF = async (consultationId, patientName) => {
        setIsDownloadingId(consultationId)
        try {
            const res = await consultationService.getConsultationDetails(consultationId)
            const details = res?.data
            if (details) {
                await generateSpecialistSkinProfilePDF(
                    details,
                    null,
                    `${(patientName || 'Patient').replace(/\s/g, '_')}_SkinProfile.pdf`
                )
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to download PDF")
        } finally {
            setIsDownloadingId(null)
        }
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">My Patients</CardTitle>
                    <CardDescription>
                        View your history of completed patient consultations.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading && consultations.length === 0 ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
                        </div>
                    ) : consultations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center">
                            <Users className="w-16 h-16 text-gray-400 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-800">No Patients Found</h3>
                            <p className="text-gray-500 mt-1">
                                You do not have any completed consultations yet.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="font-semibold">Patient Name</TableHead>
                                            <TableHead className="font-semibold">Consultation Number</TableHead>
                                            <TableHead className="font-semibold">Consultation Date</TableHead>
                                            <TableHead className="text-right font-semibold">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {consultations.map((consultation) => (
                                            <TableRow key={consultation._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar>
                                                            <AvatarImage src={consultation.user?.profilePhoto} />
                                                            <AvatarFallback>
                                                                {consultation.fullName?.charAt(0)}
                                                                {consultation.lastName?.charAt(0)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-medium">
                                                                {consultation.fullName}{' '}
                                                                (Age: {consultation.age})
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                Email: {consultation.user?.email}
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                Mobile: {consultation.user?.phoneNumber}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{consultation.consultationNumber}</TableCell>
                                                <TableCell>
                                                    {formatDate(consultation.completedAt)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => router.push(`/specialist/patient-ai-profile/${consultation._id}`)}
                                                        >
                                                            View AI Profile
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleDownloadPDF(consultation._id, consultation.fullName)}
                                                            disabled={isDownloadingId === consultation._id}
                                                        >
                                                            {isDownloadingId === consultation._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleUpdateClick(consultation._id)}
                                                        >
                                                            Update
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination Controls */}
                            {pagination.pages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <p className="text-sm text-gray-600">
                                        Page {page} of {pagination.pages}
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(page - 1)}
                                            disabled={page <= 1}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(page + 1)}
                                            disabled={page >= pagination.pages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
