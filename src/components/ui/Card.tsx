import * as React from 'react'
import { cn } from '@/lib/utils'

export function Card({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & { variant?: 'default' | 'portrait' }) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(
        'bg-card text-card-foreground border-border flex flex-col border shadow-[0_1px_2px_0_rgba(20,17,15,0.04)]',
        variant === 'default' && 'rounded-[var(--radius)]',
        variant === 'portrait' &&
          'h-full min-h-0 rounded-[2rem] shadow-[0_1px_2px_0_rgba(20,17,15,0.04),0_12px_40px_-12px_rgba(20,17,15,0.08)]',
        className
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('flex flex-col gap-1.5 px-8 pt-8', className)}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-title"
      className={cn('font-display text-3xl leading-none font-medium tracking-[-0.03em]', className)}
      {...props}
    />
  )
}

export function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-8 py-6', className)} {...props} />
}

export function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex items-center justify-between px-8 pb-8', className)}
      {...props}
    />
  )
}
