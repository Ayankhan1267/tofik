'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader } from 'lucide-react';

const reasonSchema = z.object({
    reason: z.string().min(10, { message: 'Reason must be at least 10 characters long.' }),
});

const RejectPayoutModal = ({ isOpen, onOpenChange, payout, onConfirm, isLoading }) => {
    const form = useForm({
        resolver: zodResolver(reasonSchema),
        defaultValues: { reason: '' },
    });

    if (!isOpen) return null;

    const handleSubmit = (values) => {
        onConfirm(payout._id, values.reason);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reject Payout Request</DialogTitle>
                </DialogHeader>
                <p>You are about to reject the payout request for <span className="font-bold">{payout.specialist?.name}</span> of amount <span className="font-bold">₹{payout.amount}</span>.</p>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="reason"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Reason for Rejection</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Provide a reason for rejection..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button type="submit" variant="destructive" disabled={isLoading}>
                                {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                                Confirm Rejection
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};

export default RejectPayoutModal;
