'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useCreatePayoutRequest } from '@/hooks/usePayouts';
import { Loader } from 'lucide-react';

const PayoutRequestForm = ({ availableBalance = 0 }) => {
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const createPayoutMutation = useCreatePayoutRequest();

    const baseSchema = z.object({
        amount: z.coerce
            .number()
            .positive({ message: 'Amount must be positive.' })
            .max(availableBalance, { message: "You don't have enough balance." })
            .min(100, { message: 'Minimum payout amount is ₹100.' }),
    });

    const upiSchema = baseSchema.extend({
        upiId: z.string().min(3, 'UPI ID is required.'),
        name: z.string().min(2, 'Name is required.'),
    });

    const bankSchema = baseSchema.extend({
        accountNumber: z.string().min(9, 'Account number is required.'),
        ifscCode: z.string().length(11, 'IFSC code must be 11 characters.'),
        accountHolderName: z.string().min(2, 'Account holder name is required.'),
        bankName: z.string().min(3, 'Bank name is required.'),
        branchName: z.string().optional(),
    });
    
    const formSchema = paymentMethod === 'upi' ? upiSchema : bankSchema;

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            amount: '',
            upiId: '',
            name: '',
            accountNumber: '',
            ifscCode: '',
            accountHolderName: '',
            bankName: '',
            branchName: '',
        },
    });

    const onSubmit = (values) => {
        const payoutData = {
            amount: values.amount,
            paymentMethod,
            ...(paymentMethod === 'upi' 
                ? { upiDetails: { upiId: values.upiId, name: values.name } }
                : { bankDetails: { 
                    accountNumber: values.accountNumber,
                    ifscCode: values.ifscCode,
                    accountHolderName: values.accountHolderName,
                    bankName: values.bankName,
                    branchName: values.branchName,
                }}),
        };
        createPayoutMutation.mutate(payoutData, {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <Tabs value={paymentMethod} onValueChange={setPaymentMethod} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upi">UPI</TabsTrigger>
                <TabsTrigger value="bank_transfer">Bank Transfer</TabsTrigger>
            </TabsList>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
                    <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Amount</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="Enter amount" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <TabsContent value="upi" className="space-y-4">
                        <FormField
                            control={form.control}
                            name="upiId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>UPI ID</FormLabel>
                                    <FormControl>
                                        <Input placeholder="yourname@upi" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Beneficiary Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Full Name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </TabsContent>
                    <TabsContent value="bank_transfer" className="space-y-4">
                        <FormField
                            control={form.control}
                            name="accountHolderName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Account Holder Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Full Name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="accountNumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Account Number</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter account number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="ifscCode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>IFSC Code</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter IFSC code" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="bankName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Bank Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter bank name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="branchName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Branch Name (Optional)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter branch name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </TabsContent>
                    <Button type="submit" className="w-full" disabled={createPayoutMutation.isLoading}>
                        {createPayoutMutation.isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                        Request Payout
                    </Button>
                </form>
            </Form>
        </Tabs>
    );
};

export default PayoutRequestForm;
