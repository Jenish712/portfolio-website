'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { submitContactForm, ContactFormState } from '@/app/actions/contact'
import { cn } from '@/lib/utils'
import { LoadingSpinner, AnimatedCheckmark } from '@/components/ui/AnimatedFeedback'
import { motion } from 'framer-motion'

export function ContactForm() {
  const [state, setState] = useState<ContactFormState>(null)
  const [pending, startTransition] = useTransition()
  const [timestamp, setTimestamp] = useState<number>()
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setTimestamp(Date.now())
  }, [])

  if (state?.success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="p-6 bg-secondary border border-border rounded-lg"
        role="alert"
      >
        <AnimatedCheckmark size={48} className="mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-foreground mb-2 text-center">
          Message Sent!
        </h2>
        <p className="text-muted-foreground text-center">{state.message}</p>
      </motion.div>
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await submitContactForm(state, formData)
      setState(result)
    })
  }

  const handleDisabledClick = () => {
    if (pending && buttonRef.current) {
      buttonRef.current.classList.add('disabled-shake')
      setTimeout(() => {
        buttonRef.current?.classList.remove('disabled-shake')
      }, 300)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Honeypot - hidden from users */}
      <input
        type="text"
        name="website"
        className="absolute -left-[9999px]"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <input type="hidden" name="timestamp" value={timestamp} />

      {/* Name field */}
      <div>
        <label htmlFor="name" className="block text-foreground font-mono text-sm mb-2">
          Name <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          minLength={2}
          className={cn(
            "w-full px-4 py-2 border border-border rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary form-input-transition"
          )}
          aria-describedby={state?.errors?.name ? 'name-error' : undefined}
          aria-invalid={state?.errors?.name ? 'true' : undefined}
        />
        {state?.errors?.name && (
          <motion.p
            id="name-error"
            className="mt-1 text-destructive text-sm font-mono"
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {state.errors.name[0]}
          </motion.p>
        )}
      </div>

      {/* Email field */}
      <div>
        <label htmlFor="email" className="block text-foreground font-mono text-sm mb-2">
          Email <span className="text-destructive">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className={cn(
            "w-full px-4 py-2 border border-border rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary form-input-transition"
          )}
          aria-describedby={state?.errors?.email ? 'email-error' : undefined}
          aria-invalid={state?.errors?.email ? 'true' : undefined}
        />
        {state?.errors?.email && (
          <motion.p
            id="email-error"
            className="mt-1 text-destructive text-sm font-mono"
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {state.errors.email[0]}
          </motion.p>
        )}
      </div>

      {/* Subject field */}
      <div>
        <label htmlFor="subject" className="block text-foreground font-mono text-sm mb-2">
          Subject <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          required
          minLength={5}
          className={cn(
            "w-full px-4 py-2 border border-border rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary form-input-transition"
          )}
          aria-describedby={state?.errors?.subject ? 'subject-error' : undefined}
          aria-invalid={state?.errors?.subject ? 'true' : undefined}
        />
        {state?.errors?.subject && (
          <motion.p
            id="subject-error"
            className="mt-1 text-destructive text-sm font-mono"
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {state.errors.subject[0]}
          </motion.p>
        )}
      </div>

      {/* Message field */}
      <div>
        <label htmlFor="message" className="block text-foreground font-mono text-sm mb-2">
          Message <span className="text-destructive">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          rows={6}
          className={cn(
            "w-full px-4 py-2 border border-border rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-y form-input-transition"
          )}
          aria-describedby={state?.errors?.message ? 'message-error' : undefined}
          aria-invalid={state?.errors?.message ? 'true' : undefined}
        />
        {state?.errors?.message && (
          <motion.p
            id="message-error"
            className="mt-1 text-destructive text-sm font-mono"
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {state.errors.message[0]}
          </motion.p>
        )}
      </div>

      {/* Global error message */}
      {state?.message && !state.success && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg" role="alert">
          <p className="text-sm text-destructive">{state.message}</p>
        </div>
      )}

      {/* Submit button */}
      <button
        ref={buttonRef}
        type="submit"
        disabled={pending}
        onClick={pending ? handleDisabledClick : undefined}
        className={cn(
          "w-full py-3 px-4 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed button-hover inline-flex items-center justify-center"
        )}
      >
        {pending ? (
          <>
            <LoadingSpinner size={16} className="mr-2" />
            Sending...
          </>
        ) : (
          'Send Message'
        )}
      </button>
    </form>
  )
}
