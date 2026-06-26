'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { Profile } from '@/lib/types'
import type { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    const fetchProfile = async (userId: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, assigned_business, created_at')
        .eq('id', userId)
        .single()
      if (!error && data) {
        setProfile(data)
      }
    }

    // Single source of truth — onAuthStateChange fires INITIAL_SESSION immediately
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const refreshProfile = async () => {
    const supabase = createClient()
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) return
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, assigned_business, created_at')
      .eq('id', currentUser.id)
      .single()
    if (data) setProfile(data)
  }

  return { user, profile, loading, signOut, refreshProfile }
}
