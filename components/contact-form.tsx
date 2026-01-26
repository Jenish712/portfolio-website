'use client'

import { useEffect, useState, useTransition } from 'react'
import { submitContactForm, ContactFormState } from '@/app/actions/contact'

export function ContactForm() {
  const [state, setState] = useState<ContactFormState>(null)
  const [pending, startTransition] = useTransition()
  const [timestamp, setTimestamp] = useState<number>()

  useEffect(() => {
    setTimestamp(Date.now())
  }, [])

  if (state?.success) {
    return (
      <div className="p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg" role="alert">
        <h2 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
          Message Sent!
        </h2>
        <p className="text-green-700 dark:text-green-300">{state.message}</p>
      </div>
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
        <label htmlFor="name" className="block text-sm font-medium mb-2">
          Name <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          minLength={2}
          className="w-full px-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          aria-describedby={state?.errors?.name ? 'name-error' : undefined}
          aria-invalid={state?.errors?.name ? 'true' : undefined}
        />
        {state?.errors?.name && (
          <p id="name-error" className="mt-1 text-sm text-destructive" role="alert">
            {state.errors.name[0]}
          </p>
        )}
      </div>

      {/* Email field */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-2">
          Email <span className="text-destructive">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="w-full px-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          aria-describedby={state?.errors?.email ? 'email-error' : undefined}
          aria-invalid={state?.errors?.email ? 'true' : undefined}
        />
        {state?.errors?.email && (
          <p id="email-error" className="mt-1 text-sm text-destructive" role="alert">
            {state.errors.email[0]}
          </p>
        )}
      </div>

      {/* Subject field */}
      <div>
        <label htmlFor="subject" className="block text-sm font-medium mb-2">
          Subject <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          required
          minLength={5}
          className="w-full px-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          aria-describedby={state?.errors?.subject ? 'subject-error' : undefined}
          aria-invalid={state?.errors?.subject ? 'true' : undefined}
        />
        {state?.errors?.subject && (
          <p id="subject-error" className="mt-1 text-sm text-destructive" role="alert">
            {state.errors.subject[0]}
          </p>
        )}
      </div>

      {/* Message field */}
      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-2">
          Message <span className="text-destructive">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          rows={6}
          className="w-full px-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-y"
          aria-describedby={state?.errors?.message ? 'message-error' : undefined}
          aria-invalid={state?.errors?.message ? 'true' : undefined}
        />
        {state?.errors?.message && (
          <p id="message-error" className="mt-1 text-sm text-destructive" role="alert">
            {state.errors.message[0]}
          </p>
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
        type="submit"
        disabled={pending}
        className="w-full py-3 px-4 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {pending ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  )
}
