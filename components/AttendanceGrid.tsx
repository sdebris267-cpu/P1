'use client'

import { Check, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toDevanagariDigits } from '@/lib/bs-date'
import { t } from '@/lib/i18n/np'

export type AttendanceStatus = 'absent' | 'present' | 'late'

export type AttendanceRow = {
  child: {
    id: string
    full_name: string
    avatar_url: string | null
  }
  status: AttendanceStatus
  arrival_time: string | null
}

type Props = {
  rows: AttendanceRow[]
  date: string
  onToggle: (childId: string) => void
  onMarkAllPresent: () => void
  onSave: () => void | Promise<void>
  saving?: boolean
}

export function AttendanceGrid({
  rows,
  onToggle,
  onMarkAllPresent,
  onSave,
  saving = false,
}: Props) {
  return (
    <>
      {rows.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-10">
          {t.no_children}
        </p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {rows.map((row) => (
            <ChildAttendanceCard
              key={row.child.id}
              row={row}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}

      {/* Spacer so the last row isn't hidden under the sticky footer */}
      <div className="h-32" aria-hidden />

      <div
        className="fixed z-40 right-4"
        style={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={onMarkAllPresent}
          disabled={saving || rows.length === 0}
          className="rounded-full bg-green-600 text-white px-5 py-3 shadow-lg text-sm font-medium active:scale-95 transition-transform disabled:opacity-50"
        >
          {t.mark_all}
        </button>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background px-4 pt-3"
        style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
      >
        <Button
          onClick={() => void onSave()}
          disabled={saving || rows.length === 0}
          className="w-full h-12 text-base"
        >
          {saving ? t.loading : t.save}
        </Button>
      </div>
    </>
  )
}

function ChildAttendanceCard({
  row,
  onToggle,
}: {
  row: AttendanceRow
  onToggle: (childId: string) => void
}) {
  const { child, status, arrival_time } = row
  const initials = initialsOf(child.full_name)

  return (
    <button
      type="button"
      onClick={() => onToggle(child.id)}
      aria-pressed={status !== 'absent'}
      aria-label={`${child.full_name} — ${labelFor(status)}`}
      className={cn(
        'flex flex-col items-center gap-1.5 p-2 rounded-lg border-2 transition-colors touch-manipulation active:scale-[0.97]',
        status === 'absent' && 'border-muted bg-background',
        status === 'present' && 'border-green-500 bg-green-50',
        status === 'late' && 'border-amber-500 bg-amber-50',
      )}
    >
      <div className="relative">
        <div
          className={cn(
            'h-20 w-20 rounded-full overflow-hidden flex items-center justify-center text-xl font-semibold',
            status === 'absent' && 'bg-slate-200 text-slate-600',
            status === 'present' && 'bg-green-100 text-green-800',
            status === 'late' && 'bg-amber-100 text-amber-800',
          )}
        >
          {child.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={child.avatar_url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        {status === 'present' && (
          <span className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-green-600 text-white ring-2 ring-background flex items-center justify-center">
            <Check className="h-4 w-4" strokeWidth={3} />
          </span>
        )}
        {status === 'late' && (
          <span className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-amber-500 text-white ring-2 ring-background flex items-center justify-center">
            <Clock className="h-4 w-4" strokeWidth={2.5} />
          </span>
        )}
      </div>
      <span className="text-xs font-medium w-full text-center truncate">
        {child.full_name}
      </span>
      {status === 'present' && arrival_time ? (
        <span className="text-[10px] text-muted-foreground leading-none">
          {toDevanagariDigits(arrival_time.slice(0, 5))}
        </span>
      ) : (
        <span className="text-[10px] leading-none opacity-0">·</span>
      )}
    </button>
  )
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase()
}

function labelFor(status: AttendanceStatus): string {
  return status === 'present' ? t.present : status === 'late' ? t.late : t.absent
}

// tap cycle: absent → present → late → absent
export function nextStatus(current: AttendanceStatus): AttendanceStatus {
  return current === 'absent' ? 'present' : current === 'present' ? 'late' : 'absent'
}
