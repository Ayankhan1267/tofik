'use client'

import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useMarkSessionPayment } from '@/hooks/useSessions'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function MarkPaymentDialog({ session, isOpen, onClose }) {
    const [sessionAmount, setSessionAmount] = useState('')
    const [paymentMethod, setPaymentMethod] = useState('cash')
    const [paymentNotes, setPaymentNotes] = useState('')

    const markPaymentMutation = useMarkSessionPayment()

    const handleSubmit = async () => {
        const amount = parseFloat(sessionAmount)
        if (isNaN(amount) || amount <= 0) {
            toast.error('Please enter a valid session amount.')
            return
        }

        const payload = {
            sessionAmount: amount,
            paymentMethod,
            paymentNotes
        }

        await markPaymentMutation.mutateAsync({ sessionId: session._id, payload })
        onClose()
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Mark Payment for Session</DialogTitle>
                    <DialogDescription>
                        Manually record a payment for this session. Click save when you're done.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">
                            Amount
                        </Label>
                        <Input
                            id="amount"
                            type="number"
                            value={sessionAmount}
                            onChange={(e) => setSessionAmount(e.target.value)}
                            className="col-span-3"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="method" className="text-right">
                            Method
                        </Label>
                        <select
                            id="method"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="col-span-3 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        >
                            <option value="cash">Cash</option>
                            <option value="upi">UPI</option>
                            <option value="bank_transfer">Bank Transfer</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="notes" className="text-right">
                            Notes
                        </Label>
                        <Textarea
                            id="notes"
                            value={paymentNotes}
                            onChange={(e) => setPaymentNotes(e.target.value)}
                            className="col-span-3"
                            placeholder="e.g., UPI to 9876543210@paytm"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        onClick={handleSubmit}
                        disabled={markPaymentMutation.isPending}
                    >
                        {markPaymentMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Save Payment
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
