import { NextRequest, NextResponse } from 'next/server'
import { queryOne } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { applicationNumber } = await req.json()

    if (!applicationNumber) {
      return NextResponse.json(
        { success: false, error: 'Application number is required' },
        { status: 400 }
      )
    }

    const application = queryOne<{
      application_number: string
      first_name: string
      last_name: string
      applying_class: string
      status: string
      created_at: string
    }>(
      `SELECT application_number, first_name, last_name, applying_class, status, created_at
       FROM admission_applications
       WHERE upper(application_number) = ?`,
      [applicationNumber.trim().toUpperCase()]
    )

    if (!application) {
      return NextResponse.json(
        { success: false, error: 'No application found with this reference number' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        applicationNumber: application.application_number,
        studentName: `${application.first_name} ${application.last_name}`,
        applyingClass: application.applying_class,
        status: application.status,
        submittedAt: application.created_at,
      },
    })
  } catch (error) {
    console.error('Admission status error:', error)
    return NextResponse.json(
      { success: false, error: 'Server error while checking application status' },
      { status: 500 }
    )
  }
}
