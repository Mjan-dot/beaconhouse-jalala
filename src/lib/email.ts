// src/lib/email.ts — Email sending via Nodemailer
// Falls back gracefully when SMTP is not configured

interface EmailOptions {
  to: string | string[]
  subject: string
  html: string
  text?: string
}

export async function sendEmail(opts: EmailOptions): Promise<boolean> {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass || user === 'demo@example.com') {
    // Log to console in development — don't fail silently
    console.log('[EMAIL] SMTP not configured. Would have sent:')
    console.log(`  To: ${Array.isArray(opts.to) ? opts.to.join(', ') : opts.to}`)
    console.log(`  Subject: ${opts.subject}`)
    return true // Return true so callers don't fail in dev mode
  }

  try {
    // Dynamic import to avoid build issues if nodemailer isn't installed
    const nodemailer = await import('nodemailer').catch(() => null)
    if (!nodemailer) {
      console.warn('[EMAIL] nodemailer not installed — email not sent')
      return false
    }

    const transporter = nodemailer.default.createTransport({
      host,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    })

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || user,
      to: Array.isArray(opts.to) ? opts.to.join(', ') : opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    })
    return true
  } catch (error) {
    console.error('[EMAIL] Send failed:', error)
    return false
  }
}

export function absenceEmailHtml(studentName: string, date: string, className: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1a1b52; color: white; padding: 20px; text-align: center;">
        <h2>Beaconhouse Jalala Campus</h2>
        <p>Attendance Notification</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        <p>Dear Parent/Guardian,</p>
        <p>This is to inform you that <strong>${studentName}</strong> was <strong style="color:#dc2626">absent</strong> from <strong>${className}</strong> on <strong>${date}</strong>.</p>
        <p>If this absence was authorized, please contact the school office. If you were not aware of this absence, please follow up with your child.</p>
        <p>For any queries, please contact the school office.</p>
        <p>Regards,<br/><strong>Beaconhouse Jalala Campus</strong></p>
      </div>
      <div style="padding: 10px; text-align: center; color: #666; font-size: 12px;">
        <em>This is an automated notification. Please do not reply to this email.</em>
      </div>
    </div>
  `
}
