import {
  createClientComponentClient,
  createServerComponentClient,
  createRouteHandlerClient,
  createMiddlewareClient,
} from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import type { NextRequest, NextResponse } from 'next/server'
import type { Database } from '@/types/database'

export const createBrowserSupabase = () =>
  createClientComponentClient<Database>()

export const createServerSupabase = () =>
  createServerComponentClient<Database>({ cookies })

export const createRouteSupabase = () =>
  createRouteHandlerClient<Database>({ cookies })

export const createMiddlewareSupabase = (
  req: NextRequest,
  res: NextResponse,
) => createMiddlewareClient<Database>({ req, res })
