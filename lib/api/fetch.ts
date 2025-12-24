'use client'

import { supabase } from '@/lib/supabase/client'

/**
 * Makes an authenticated API request by including Supabase auth tokens in headers.
 * Use this for all API calls that require authentication.
 */
export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  // Get the current session
  const { data: { session } } = await supabase.auth.getSession()
  
  // Build headers with auth tokens
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  
  if (session) {
    headers.set('Authorization', `Bearer ${session.access_token}`)
    if (session.refresh_token) {
      headers.set('X-Refresh-Token', session.refresh_token)
    }
  }
  
  return fetch(url, {
    ...options,
    headers,
  })
}

/**
 * Shorthand for authenticated POST requests
 */
export async function authPost<T = unknown>(
  url: string,
  body: T
): Promise<Response> {
  return authenticatedFetch(url, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

/**
 * Shorthand for authenticated GET requests
 */
export async function authGet(url: string): Promise<Response> {
  return authenticatedFetch(url, {
    method: 'GET',
  })
}

