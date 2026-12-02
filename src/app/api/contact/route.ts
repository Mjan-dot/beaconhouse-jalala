import { NextRequest, NextResponse } from 'next/server'
import { execute, generateId } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, subject, message } = await req.json()

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Name, email, subject, and message are required fields' },
        { status: 400 }
      )
    }

    const id = generateId ? generateId() : Math.random().toString(36).substring(2)
    const now = new Date().toISOString()

    execute(
      `INSERT INTO contact_inquiries (id, name, email, phone, subject, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`,
      [id, name.trim(), email.trim().toLowerCase(), phone?.trim() || null, subject.trim(), message.trim(), now]
    )

    return NextResponse.json({
      success: true,
      message: 'Your inquiry has been registered successfully.',
    })
  } catch (error) {
    console.error('Contact inquiry submission error:', error)
    return NextResponse.json(
      { error: 'Failed to process inquiry due to server error' },
      { status: 500 }
    )
  }
}
