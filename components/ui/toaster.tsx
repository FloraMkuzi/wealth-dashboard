// components/ui/toaster.tsx
'use client'

import * as React from 'react'
import * as ToastPrimitive from '@radix-ui/react-toast'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

const ToastProvider = ToastPrimitive.Provider
const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn('fixed bottom-20 lg:bottom-4 right-4 z-[100] flex flex-col gap-2 w-[360px] max-w-[calc(100vw-32px)]', className)}
    {...props}
  />
))
ToastViewport.displayName = ToastPrimitive.Viewport.displayName

type ToastType = 'success' | 'error' | 'info'

interface ToastState {
  id: string
  title: string
  description?: string
  type: ToastType
}

const ToastContext = React.createContext<{
  toasts: ToastState[]
  toast: (t: Omit<ToastState, 'id'>) => void
  dismiss: (id: string) => void
}>({ toasts: [], toast: () => {}, dismiss: () => {} })

export function Toaster() {
  const { toasts, dismiss } = React.useContext(ToastContext)

  const icons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-gold-400 shrink-0" />,
  }

  return (
    <ToastProvider swipeDirection="right">
      {toasts.map((t) => (
        <ToastPrimitive.Root
          key={t.id}
          open
          onOpenChange={(open) => { if (!open) dismiss(t.id) }}
          className={cn(
            'flex items-start gap-3 rounded-xl border border-charcoal-700 bg-charcoal-800 p-4 shadow-2xl',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-right-full',
          )}
        >
          {icons[t.type]}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white">{t.title}</div>
            {t.description && <div className="text-xs text-charcoal-400 mt-0.5">{t.description}</div>}
          </div>
          <ToastPrimitive.Close
            className="text-charcoal-400 hover:text-white transition-colors"
            onClick={() => dismiss(t.id)}
          >
            <X className="w-4 h-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}

export function ToastContextProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastState[]>([])

  const toast = React.useCallback((t: Omit<ToastState, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { ...t, id }])
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4000)
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }, [])

  return <ToastContext.Provider value={{ toasts, toast, dismiss }}>{children}</ToastContext.Provider>
}

export function useToast() {
  return React.useContext(ToastContext)
}
