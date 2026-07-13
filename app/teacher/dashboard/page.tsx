'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Users,
  CheckCircle,
  ClipboardList,
  Utensils,
  Moon,
  Camera,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { createBrowserSupabase } from '@/lib/supabase'
import { formatBSToday, todayInNepal, toDevanagariDigits } from '@/lib/bs-date'
import { t } from '@/lib/i18n/np'

type ActivityItem =
  | {
      id: string
      kind: 'meal'
      childName: string
      mealType: 'tiffin' | 'lunch'
      createdAt: string
    }
  | {
      id: string
      kind: 'photo'
      childName: string
      caption: string | null
      createdAt: string
    }

type Stats = {
  totalChildren: number
  presentToday: number
  pendingReports: number
}

export default function TeacherDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [teacherName, setTeacherName] = useState('')
  const [noSchool, setNoSchool] = useState(false)
  const [stats, setStats] = useState<Stats>({
    totalChildren: 0,
    presentToday: 0,
    pendingReports: 0,
  })
  const [activity, setActivity] = useState<ActivityItem[]>([])

  useEffect(() => {
    let cancelled = false

    async function load() {
      const supabase = createBrowserSupabase()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user || cancelled) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('id, name, school_id')
        .eq('id', user.id)
        .single()
      if (cancelled || !profile) return

      setTeacherName(profile.name ?? '')

      if (!profile.school_id) {
        setNoSchool(true)
        setLoading(false)
        return
      }

      const today = todayInNepal()

      const [childrenRes, presentRes, reportsRes, mealsRes, mediaRes] =
        await Promise.all([
          supabase
            .from('children')
            .select('id, full_name')
            .eq('school_id', profile.school_id),
          supabase
            .from('attendance_logs')
            .select('child_id')
            .eq('date', today)
            .eq('status', 'present'),
          supabase
            .from('daily_reports')
            .select('child_id')
            .eq('date', today),
          supabase
            .from('meal_logs')
            .select('id, child_id, meal_type, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
          supabase
            .from('media')
            .select('id, child_id, caption, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
        ])

      if (cancelled) return

      const children = childrenRes.data ?? []
      const presentIds = new Set(
        (presentRes.data ?? []).map((r) => r.child_id),
      )
      const reportIds = new Set(
        (reportsRes.data ?? []).map((r) => r.child_id),
      )
      const pending = children.filter((c) => !reportIds.has(c.id)).length

      setStats({
        totalChildren: children.length,
        presentToday: presentIds.size,
        pendingReports: pending,
      })

      const nameById = new Map(children.map((c) => [c.id, c.full_name]))
      const merged: ActivityItem[] = [
        ...(mealsRes.data ?? []).map((m) => ({
          id: `meal-${m.id}`,
          kind: 'meal' as const,
          childName: nameById.get(m.child_id) ?? '',
          mealType: m.meal_type,
          createdAt: m.created_at,
        })),
        ...(mediaRes.data ?? []).map((m) => ({
          id: `media-${m.id}`,
          kind: 'photo' as const,
          childName: nameById.get(m.child_id) ?? '',
          caption: m.caption,
          createdAt: m.created_at,
        })),
      ]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)

      setActivity(merged)
      setLoading(false)
    }

    load().catch(() => {
      if (!cancelled) {
        setError(true)
        setLoading(false)
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main
      className="min-h-dvh bg-muted/30 mx-auto max-w-md px-4 pt-6 pb-24"
      style={{ paddingBottom: 'calc(6rem + env(safe-area-inset-bottom))' }}
    >
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">
          {t.greeting}
          {teacherName ? `, ${teacherName}` : ''}!
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{formatBSToday()}</p>
      </header>

      {noSchool ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-base leading-relaxed">{t.no_school}</p>
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-destructive">{t.error_generic}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <StatsGrid loading={loading} stats={stats} />
          <QuickActions />
          <RecentActivity loading={loading} items={activity} />
        </>
      )}
    </main>
  )
}

function StatsGrid({ loading, stats }: { loading: boolean; stats: Stats }) {
  return (
    <section className="grid grid-cols-3 gap-3 mb-6">
      <StatCard
        icon={<Users className="h-5 w-5" />}
        label={t.total_children}
        value={stats.totalChildren}
        tone="blue"
        loading={loading}
      />
      <StatCard
        icon={<CheckCircle className="h-5 w-5" />}
        label={t.present_today}
        value={stats.presentToday}
        tone="green"
        loading={loading}
      />
      <StatCard
        icon={<ClipboardList className="h-5 w-5" />}
        label={t.pending_reports}
        value={stats.pendingReports}
        tone="amber"
        loading={loading}
      />
    </section>
  )
}

const TONE_STYLES = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  green: 'bg-green-50 text-green-700 ring-green-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
} as const

function StatCard({
  icon,
  label,
  value,
  tone,
  loading,
}: {
  icon: React.ReactNode
  label: string
  value: number
  tone: keyof typeof TONE_STYLES
  loading: boolean
}) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-3 flex flex-col items-center text-center gap-1">
        <div
          className={cn(
            'h-9 w-9 rounded-full ring-1 flex items-center justify-center',
            TONE_STYLES[tone],
          )}
        >
          {icon}
        </div>
        {loading ? (
          <div className="h-7 w-8 rounded-md bg-muted animate-pulse mt-1" />
        ) : (
          <div className="text-2xl font-bold leading-none mt-1">
            {toDevanagariDigits(value)}
          </div>
        )}
        <div className="text-[11px] text-muted-foreground leading-tight">
          {label}
        </div>
      </CardContent>
    </Card>
  )
}

const QUICK_ACTIONS = [
  {
    href: '/teacher/attendance',
    label: t.attendance,
    Icon: CheckCircle,
    tone: 'blue',
  },
  {
    href: '/teacher/log-meal',
    label: t.log_meal,
    Icon: Utensils,
    tone: 'green',
  },
  { href: '/teacher/log-nap', label: t.log_nap, Icon: Moon, tone: 'amber' },
  {
    href: '/teacher/capture',
    label: t.capture_photo,
    Icon: Camera,
    tone: 'blue',
  },
] as const

function QuickActions() {
  return (
    <section className="mb-6">
      <h2 className="text-sm font-medium text-muted-foreground mb-2">
        {t.quick_actions}
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {QUICK_ACTIONS.map(({ href, label, Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="min-h-[96px] rounded-lg border bg-card shadow-sm p-4 flex flex-col items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <div
              className={cn(
                'h-10 w-10 rounded-full ring-1 flex items-center justify-center',
                TONE_STYLES[tone],
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-center">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function RecentActivity({
  loading,
  items,
}: {
  loading: boolean
  items: ActivityItem[]
}) {
  return (
    <section>
      <h2 className="text-sm font-medium text-muted-foreground mb-2">
        {t.recent_activity}
      </h2>
      <Card className="shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <ul className="divide-y">
              {Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="flex items-center gap-3 p-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                  </div>
                </li>
              ))}
            </ul>
          ) : items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              {t.no_activity}
            </p>
          ) : (
            <ul className="divide-y">
              {items.map((item) => (
                <ActivityRow key={item.id} item={item} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

function ActivityRow({ item }: { item: ActivityItem }) {
  const isMeal = item.kind === 'meal'
  const Icon = isMeal ? Utensils : Camera
  const tone: keyof typeof TONE_STYLES = isMeal ? 'green' : 'blue'
  const detail = isMeal
    ? item.mealType === 'tiffin'
      ? t.ate_tiffin
      : t.ate_lunch
    : t.photo_added
  return (
    <li className="flex items-center gap-3 p-3">
      <div
        className={cn(
          'h-8 w-8 rounded-full ring-1 flex items-center justify-center shrink-0',
          TONE_STYLES[tone],
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <span className="font-medium">{item.childName || '—'}</span>
          {' '}
          <span className="text-muted-foreground">{detail}</span>
        </p>
        {item.kind === 'photo' && item.caption ? (
          <p className="text-xs text-muted-foreground truncate">
            {item.caption}
          </p>
        ) : null}
      </div>
    </li>
  )
}
