import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, execute } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth('admin')
  if (authResult instanceof NextResponse) return authResult

  try {
    const settings = queryAll('SELECT key, value, description FROM system_settings')
    const settingsMap: Record<string, string> = {}
    for (const s of settings) {
      settingsMap[s.key as string] = s.value as string
    }

    return NextResponse.json({ success: true, data: settingsMap })
  } catch (error) {
    console.error('Fetch settings error:', error)
    return NextResponse.json({ error: 'Failed to retrieve settings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth('admin')
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const updates = await req.json()
    const now = new Date().toISOString()

    for (const [key, value] of Object.entries(updates)) {
      execute(
        `INSERT INTO system_settings (key, value, updated_by, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
        [key, String(value), user.id, now]
      )
    }

    await auditLog({
      userId: user.id,
      action: 'UPDATE_SYSTEM_SETTINGS',
      entity: 'SETTINGS',
      newValues: updates,
    })

    return NextResponse.json({ success: true, message: 'Settings successfully updated' })
  } catch (error) {
    console.error('Update settings error:', error)
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  }
}
