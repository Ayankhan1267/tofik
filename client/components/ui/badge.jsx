import * as React from 'react'
import { cva } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center justify-center font-medium transition-all duration-200 shadow-sm', {
    variants: {
        variant: {
            default: 'bg-slate-900 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-slate-800',
            bestseller: 'bg-amber-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-amber-600 shadow-lg',
            new: 'bg-emerald-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-emerald-600 shadow-lg',
            limited: 'bg-purple-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-purple-600 shadow-lg',
            choice: 'bg-rose-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-rose-600 shadow-lg',
            favorite: 'bg-pink-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-pink-600 shadow-lg',
            trending: 'bg-orange-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-orange-600 shadow-lg',
            secondary: 'bg-gray-100 text-gray-700 text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-gray-200',
            outline: 'bg-transparent text-gray-700 text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-gray-300',
            destructive: 'bg-red-500 text-white text-xs max-sm:text-[8px] px-2.5 py-1 rounded-md border border-red-600'
        }
    },
    defaultVariants: {
        variant: 'default'
    }
})

function Badge({ className, variant, ...props }) {
    return (
        <div
            className={cn(badgeVariants({ variant }), className)}
            {...props}
        />
    )
}

export { Badge, badgeVariants }

