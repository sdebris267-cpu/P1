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
import { isValidNepalMobile, signInWithPhone } from '@/lib/auth'
import { t } from '@/lib/i18n/np'

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!isValidNepalMobile(phone)) {
      setError(t.error_phone)
      return
    }
    if (password.length < 6) {
      setError(t.error_password_short)
      return
    }

    setLoading(true)
    try {
      await signInWithPhone(phone, password)
      router.push('/')
      router.refresh()
    } catch {
      setError(t.error_credentials)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">{t.login}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 text-lg"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm text-destructive text-center"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 text-base"
          >
            {loading ? t.loading : t.submit}
          </Button>

          <p className="text-center text-sm text-muted-foreground pt-2">
            {t.no_account}{' '}
            <Link href="/register" className="text-primary font-medium underline">
              {t.register}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
