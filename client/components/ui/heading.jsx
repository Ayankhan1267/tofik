import { cn } from '@/lib/utils'
import React from 'react'

export const Heading = ({title , className}) => {
  return (
      <div className={cn('flex items-center justify-center gap-2 mb-12', className)}>

              <h2 className={cn('text-4xl font-semibold text-gray-900 text-center', className)}>{title}</h2>
      </div>
  )
}