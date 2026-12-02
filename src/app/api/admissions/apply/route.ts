import { NextRequest, NextResponse } from 'next/server'
import { execute, generateId } from '@/lib/db'
import path from 'path'
import fs from 'fs'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()

    const firstName = formData.get('studentFirstName') as string
    const lastName = formData.get('studentLastName') as string
    const dateOfBirth = formData.get('dateOfBirth') as string
    const gender = formData.get('gender') as string
    const applyingClass = formData.get('applyingClass') as string
    const previousSchool = (formData.get('previousSchool') as string) || ''
    const parentName = formData.get('parentFullName') as string
    const parentPhone = formData.get('parentPhone') as string
    const parentEmail = formData.get('parentEmail') as string
    const address = formData.get('address') as string
    const notes = (formData.get('additionalInfo') as string) || ''

    if (!firstName || !lastName || !applyingClass || !parentName || !parentPhone || !parentEmail || !address) {
      return NextResponse.json(
        { success: false, error: 'Please provide all required fields' },
        { status: 400 }
      )
    }

    const appId = generateId()
    const appYear = new Date().getFullYear()
    const randomDigits = Math.floor(10000 + Math.random() * 90000)
    const applicationNumber = `BH-JALALA-${appYear}-${randomDigits}`
    const now = new Date().toISOString()

    execute(
      `INSERT INTO admission_applications (
        id, application_number, first_name, last_name, date_of_birth, gender,
        applying_class, previous_school, parent_name, parent_phone, parent_email,
        address, status, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received', ?, ?, ?)`,
      [
        appId,
        applicationNumber,
        firstName.trim(),
        lastName.trim(),
        dateOfBirth || null,
        gender || 'other',
        applyingClass.trim(),
        previousSchool.trim() || null,
        parentName.trim(),
        parentPhone.trim(),
        parentEmail.trim().toLowerCase(),
        address.trim(),
        notes.trim() || null,
        now,
        now,
      ]
    )

    // Handle document upload if provided
    const file = formData.get('document') as File | null
    if (file && file.size > 0) {
      const uploadDir = path.join(process.cwd(), 'uploads', 'admissions')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }

      const buffer = Buffer.from(await file.arrayBuffer())
      const safeName = `${appId}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
      const filePath = path.join(uploadDir, safeName)
      fs.writeFileSync(filePath, buffer)

      const docId = generateId()
      execute(
        `INSERT INTO admission_documents (id, application_id, document_type, filename, original_name, uploaded_at)
         VALUES (?, ?, 'certificate', ?, ?, ?)`,
        [docId, appId, safeName, file.name, now]
      )
    }

    return NextResponse.json({
      success: true,
      applicationNumber,
      message: 'Application submitted successfully',
    })
  } catch (error) {
    console.error('Admission apply error:', error)
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred while processing the application.' },
      { status: 500 }
    )
  }
}
