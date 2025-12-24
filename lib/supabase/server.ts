import { createServerClient as createSupabaseServerClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

/**
 * Creates a Supabase server client using cookies (for Server Components/Actions)
 */
export async function createServerClient() {
  const cookieStore = await cookies()
  
  return createSupabaseServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          try {
            cookieStore.set(name, value, options)
          } catch (error) {
            // Cookie setting can fail in Server Components
          }
        },
        remove(name: string, options: any) {
          try {
            cookieStore.set(name, '', { ...options, maxAge: 0 })
          } catch (error) {
            // Cookie removal can fail in Server Components
          }
        },
      },
    }
  )
}

/**
 * Creates a Supabase client authenticated with tokens from request headers.
 * Use this in API routes where the frontend sends tokens via Authorization header.
 * 
 * @param request - The NextRequest object containing auth headers
 * @returns Supabase client with the user's session, or null if not authenticated
 */
export async function createAuthenticatedClient(request: NextRequest) {
  const authHeader = request.headers.get('Authorization')
  const refreshToken = request.headers.get('X-Refresh-Token')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { supabase: null, user: null, error: 'No authorization header' }
  }
  
  const accessToken = authHeader.replace('Bearer ', '')
  
  // Create a Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  )
  
  // Set the session with the provided tokens
  if (refreshToken) {
    await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    })
  }
  
  // Verify the user
  const { data: { user }, error } = await supabase.auth.getUser(accessToken)
  
  if (error || !user) {
    return { supabase: null, user: null, error: error?.message || 'Invalid token' }
  }
  
  return { supabase, user, error: null }
}
