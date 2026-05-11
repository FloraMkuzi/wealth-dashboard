// components/ui/badge.tsx
import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-gold-500/15 text-gold-400 border border-gold-500/25',
        success: 'bg-green-500/15 text-green-400 border border-green-500/25',
        warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
        danger: 'bg-red-500/15 text-red-400 border border-red-500/25',
        secondary: 'bg-charcoal-700 text-charcoal-300',
        essentials: 'bg-gold-500/15 text-gold-400 border border-gold-500/20',
        enjoyment: 'bg-amber-700/20 text-amber-300 border border-amber-600/20',
        wealth: 'bg-slate-600/20 text-slate-300 border border-slate-500/20',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
