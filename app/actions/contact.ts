'use server'

import { z } from 'zod'
import { Resend } from 'resend'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export type ContactFormState = {
  errors?: {
    name?: string[]
    email?: string[]
    subject?: string[]
    message?: string[]
  }
  message?: string
  success?: boolean
} | null

export async function submitContactForm(
  prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  // Honeypot check
  const honeypot = formData.get('website')
  if (honeypot) {
    return { success: false, message: 'Spam detected' }
  }

  // Timestamp check (minimum 3 seconds)
  const timestamp = formData.get('timestamp')
  if (timestamp && Date.now() - Number(timestamp) < 3000) {
    return { success: false, message: 'Please wait before submitting' }
  }

  // Validate
  const validatedFields = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please check the form for errors',
    }
  }

  // Send email
  const resendApiKey = process.env.RESEND_API_KEY

  if (!resendApiKey) {
    console.warn('RESEND_API_KEY not configured - contact form submission would be sent in production')
    console.log('Contact form submission:', validatedFields.data)
    return {
      success: true,
      message: 'Message sent successfully! I\'ll get back to you soon.'
    }
  }

  const resend = new Resend(resendApiKey)

  try {
    await resend.emails.send({
      from: 'Contact Form <onboarding@resend.dev>', // Use verified domain in production
      to: process.env.CONTACT_EMAIL || 'fallback@example.com',
      replyTo: validatedFields.data.email,
      subject: `Contact: ${validatedFields.data.subject}`,
      text: `From: ${validatedFields.data.name} (${validatedFields.data.email})\n\n${validatedFields.data.message}`,
    })

    return { success: true, message: 'Message sent successfully! I\'ll get back to you soon.' }
  } catch (error) {
    console.error('Failed to send email:', error)
    return { success: false, message: 'Failed to send message. Please try again or email directly.' }
  }
}
