'use client'

import { useEffect, useState } from 'react'
import {
  AttendanceGrid,
  nextStatus,
  type AttendanceRow,
  type AttendanceStatus,
} from '@/components/AttendanceGrid'
import { createBrowserSupabase } from '@/lib/supabase'
import {
  formatBSToday,
  nepalTimeString,
  todayInNepal,
} from '@/lib/bs-date'
import { t } from '@/lib/i18n/np'

export default function TeacherAttendancePage() {
  const today = todayInNepal()
  const [rows, setRows] = useState<AttendanceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [noSchool, setNoSchool] = useState(false)
  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'err' } | null>(
    null,
  )

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(() => {
    let cancelled = false
    async function load() {
      const supabase = createBrowserSupabase()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user || cancelled) return
      setUserId(user.id)

      const { data: profile } = await supabase
        .from('profiles')
        .select('school_id')
        .eq('id', user.id)
        .single()
      if (cancelled || !profile) return
      if (!profile.school_id) {
        setNoSchool(true)
        setLoading(false)
        return
      }

      const [childrenRes, logsRes] = await Promise.all([
        supabase
          .from('children')
          .select('id, full_name, avatar_url')
          .eq('school_id', profile.school_id)
          .order('full_name', { ascending: true }),
        supabase
          .from('attendance_logs')
          .select('child_id, status, arrival_time')
          .eq('date', today),
      ])
      if (cancelled) return

      const logByChild = new Map(
        (logsRes.data ?? []).map((l) => [l.child_id, l]),
      )
      const initial: AttendanceRow[] = (childrenRes.data ?? []).map((c) => {
        const log = logByChild.get(c.id)
        return {
          child: c,
          status: (log?.status as AttendanceStatus) ?? 'absent',
          arrival_time: log?.arrival_time ?? null,
        }
      })
      setRows(initial)
      setLoading(false)
    }
    load().catch(() => {
      if (!cancelled) {
        setToast({ text: t.error_generic, kind: 'err' })
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [today])

  function toggleChild(childId: string) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.child.id !== childId) return r
        const status = nextStatus(r.status)
        const arrival_time =
          status === 'present'
            ? r.arrival_time ?? nepalTimeString()
            : r.arrival_time
        return { ...r, status, arrival_time }
      }),
    )
  }

  function markAllPresent() {
    const now = nepalTimeString()
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        status: 'present',
        arrival_time: r.arrival_time ?? now,
      })),
    )
  }

  async function handleSave() {
    if (!userId) return
    setSaving(true)
    const snapshot = rows
    try {
      const supabase = createBrowserSupabase()
      const payload = snapshot.map((r) => ({
        child_id: r.child.id,
        date: today,
        status: r.status,
        arrival_time: r.status === 'present' ? r.arrival_time : null,
        created_by: userId,
      }))
      const { error } = await supabase
        .from('attendance_logs')
        .upsert(payload, { onConflict: 'child_id,date' })
      if (error) throw error
      setToast({ text: t.attendance_saved, kind: 'ok' })
    } catch {
      setToast({ text: t.error_generic, kind: 'err' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-dvh bg-muted/30 mx-auto max-w-md px-4 pt-6">
      <header className="mb-4">
        <h1 className="text-xl font-semibold">{t.attendance}</h1>
        <p className="text-sm text-muted-foreground">{formatBSToday()}</p>
      </header>

      {noSchool ? (
        <p className="text-center py-8 text-sm">{t.no_school}</p>
      ) : loading ? (
        <AttendanceSkeleton />
      ) : (
        <AttendanceGrid
          rows={rows}
          date={today}
          onToggle={toggleChild}
          onMarkAllPresent={markAllPresent}
          onSave={handleSave}
          saving={saving}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={
            'fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-md shadow-lg text-sm font-medium ' +
            (toast.kind === 'ok'
              ? 'bg-green-600 text-white'
              : 'bg-destructive text-destructive-foreground')
          }
          style={{ bottom: 'calc(6.5rem + env(safe-area-inset-bottom))' }}
        >
          {toast.text}
        </div>
      )}
    </main>
  )
}

function AttendanceSkeleton() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5 p-2">
          <div className="h-20 w-20 rounded-full bg-muted animate-pulse" />
          <div className="h-3 w-16 rounded bg-muted animate-pulse" />
        </div>
      ))}
    </div>
  )
}
