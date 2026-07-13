'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  isValidNepalMobile,
  signUpWithPhone,
  type Role,
} from '@/lib/auth'
import { t } from '@/lib/i18n/np'

type SelectableRole = Extract<Role, 'teacher' | 'parent'>

export default function RegisterPage() {
  const router = useRouter()
  const [role, setRole] = useState<SelectableRole>('teacher')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [schoolName, setSchoolName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError(t.error_name)
    if (!isValidNepalMobile(phone)) return setError(t.error_phone)
    if (password.length < 6) return setError(t.error_password_short)
    if (role === 'teacher' && !schoolName.trim()) {
      return setError(t.error_school_name)
    }

    setLoading(true)
    try {
      await signUpWithPhone({
        phone,
        password,
        name: name.trim(),
        role,
        schoolName: role === 'teacher' ? schoolName.trim() : undefined,
      })
      router.push('/')
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      if (msg === 'EMAIL_CONFIRMATION_ENABLED') {
        setError(t.error_email_confirmation)
      } else if (msg.toLowerCase().includes('already registered')) {
        setError(t.error_phone_taken)
      } else {
        setError(t.error_generic)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">{t.register}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label className="text-base">{t.role}</Label>
            <div className="grid grid-cols-2 gap-2">
              <RoleButton
                selected={role === 'teacher'}
                onClick={() => setRole('teacher')}
                label={t.role_teacher}
                disabled={loading}
              />
              <RoleButton
                selected={role === 'parent'}
                onClick={() => setRole('parent')}
                label={t.role_parent}
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name" className="text-base">
              {t.name}
            </Label>
            <Input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 text-lg"
              required
              disabled={loading}
            />
          </div>

          {role === 'teacher' && (
            <div className="space-y-2">
              <Label htmlFor="school" className="text-base">
                {t.school_name}
              </Label>
              <Input
                id="school"
                name="school"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="h-12 text-lg"
                required
                disabled={loading}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-base">
              {t.phone}
            </Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={10}
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
              }
              placeholder="98XXXXXXXX"
              className="h-12 text-lg"
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-base">
              {t.password}
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 text-lg"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive text-center">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 text-base"
          >
            {loading ? t.loading : t.create_account}
          </Button>

          <p className="text-center text-sm text-muted-foreground pt-2">
            {t.have_account}{' '}
            <Link href="/login" className="text-primary font-medium underline">
              {t.login}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}

function RoleButton({
  selected,
  onClick,
  label,
  disabled,
}: {
  selected: boolean
  onClick: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'h-12 rounded-md border text-base font-medium transition-colors disabled:opacity-50',
        selected
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-background hover:bg-accent',
      )}
    >
      {label}
    </button>
  )
}
