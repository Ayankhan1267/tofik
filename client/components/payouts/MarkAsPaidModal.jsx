'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader } from 'lucide-react';

const transactionIdSchema = z.object({
    transactionId: z.string().min(5, { message: 'Transaction ID is required.' }),
});

const MarkAsPaidModal = ({ isOpen, onOpenChange, payout, onConfirm, isLoading }) => {
    const form = useForm({
        resolver: zodResolver(transactionIdSchema),
        defaultValues: { transactionId: '' },
    });

    if (!isOpen) return null;

    const handleSubmit = (values) => {
        onConfirm(payout._id, values.transactionId);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Mark Payout as Paid</DialogTitle>
                </DialogHeader>
                <p>You are about to mark the payout for <span className="font-bold">{payout.specialist?.name}</span> of amount <span className="font-bold">₹{payout.amount}</span> as paid.</p>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="transactionId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Transaction ID / Reference</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter the transaction ID" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button type="submit" variant="success" disabled={isLoading}>
                                {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                                Confirm and Mark as Paid
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};

export default MarkAsPaidModal;
