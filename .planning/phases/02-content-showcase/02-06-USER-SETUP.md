# Contact Form - User Setup

**Phase:** 02-content-showcase
**Plan:** 02-06
**Service:** Resend (Email Delivery)

This plan requires manual configuration of external services to enable contact form email delivery.

## Required Services

### Resend

**Purpose:** Email delivery for contact form submissions

**Setup Steps:**

1. **Create Resend Account**
   - Visit: https://resend.com/
   - Sign up for free account (100 emails/day on free tier)

2. **Get API Key**
   - Navigate to: Dashboard → API Keys
   - Click "Create API Key"
   - Name: "Portfolio Contact Form"
   - Permissions: "Sending access" (default)
   - Copy the API key (shown only once)

3. **Add Environment Variables**

   Add to `.env.local`:
   ```bash
   RESEND_API_KEY=re_your_api_key_here
   CONTACT_EMAIL=your-email@example.com
   ```

   - `RESEND_API_KEY`: The API key from step 2
   - `CONTACT_EMAIL`: Your email address where contact form submissions should be sent

4. **Optional: Verify Domain (Recommended for Production)**

   **Why:** Increases deliverability, removes "via resend.dev" in email headers

   **Steps:**
   - Navigate to: Dashboard → Domains → Add Domain
   - Enter your domain (e.g., `example.com`)
   - Add DNS records as shown (SPF, DKIM, DMARC)
   - Wait for verification (can take up to 72 hours)

   **After verification:**
   - Update `app/actions/contact.ts` line 64:
     ```typescript
     from: 'Contact Form <contact@yourdomain.com>', // Replace onboarding@resend.dev
     ```

## Verification

After setup, verify contact form works:

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Visit contact page:**
   ```
   http://localhost:3000/contact
   ```

3. **Fill out form:**
   - Name: Test User
   - Email: test@example.com
   - Subject: Testing contact form
   - Message: This is a test message.

4. **Submit and verify:**
   - Form should show "Message sent successfully!"
   - Check your `CONTACT_EMAIL` inbox for the message
   - Reply-to should be set to the form submitter's email

## Development Without Setup

**Without `RESEND_API_KEY`:**
- Contact form still works (validates inputs, shows success message)
- Submission is logged to console instead of emailed
- Useful for testing form UI/UX without Resend account

**Console output example:**
```
RESEND_API_KEY not configured - contact form submission would be sent in production
Contact form submission: {
  name: 'Test User',
  email: 'test@example.com',
  subject: 'Testing contact form',
  message: 'This is a test message.'
}
```

## Troubleshooting

**Email not received:**
- Check spam folder
- Verify `CONTACT_EMAIL` is correct
- Verify `RESEND_API_KEY` is valid (check Resend Dashboard → API Keys)
- Check dev server logs for errors

**"Failed to send message" error:**
- Check Resend Dashboard → Logs for error details
- Verify API key has "Sending access" permission
- Check if free tier limit (100/day) reached

**Production considerations:**
- Verify domain for better deliverability (see step 4 above)
- Update `from` address to use verified domain
- Monitor Resend Dashboard → Logs for delivery issues
- Consider adding rate limiting (not included in this plan)

---
*Generated: 2026-01-26*
*Plan: 02-06 Contact Page with Form*
