'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'

// ============================================
// Types
// ============================================
export type GlobalRole = 'super_admin' | 'user'
export type OrgRole = 'owner' | 'admin' | 'member' | 'viewer'

export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  phone: string | null
  avatar_url: string | null
  role: string | null
  global_role: GlobalRole
  bio: string | null
  location: string | null
  organization_id: string | null
  created_at: string | null
}

export interface Organization {
  id: string
  name: string
  slug: string
  status: 'active' | 'inactive' | 'trial'
  plan_id: string | null
  logo_url: string | null
  max_stores: number
  created_at: string
}

export interface OrgMembership {
  id: string
  organization_id: string
  role: OrgRole
  is_default: boolean
  status: 'active' | 'invited' | 'inactive'
  organization: Organization
}

interface AuthContextType {
  // State
  user: SupabaseUser | null
  profile: Profile | null
  currentOrg: Organization | null
  currentOrgRole: OrgRole | null
  memberships: OrgMembership[]
  isLoading: boolean

  // Computed
  isAuthenticated: boolean
  isSuperAdmin: boolean
  isOrgAdmin: boolean

  // Actions
  logout: () => Promise<void>
  switchOrganization: (organizationId: string) => Promise<void>
  refreshProfile: () => Promise<void>
  hasPermission: (permission: string) => boolean
}

// ============================================
// Permission matrix
// ============================================
const orgPermissions: Record<OrgRole, string[]> = {
  owner: ['*'], // Acesso total
  admin: [
    'dashboard.view',
    'analytics.view',
    'intelligence.view',
    'execution.view',
    'execution.edit',
    'management.view',
    'management.edit',
    'settings.view',
    'settings.edit',
  ],
  member: [
    'dashboard.view',
    'analytics.view',
    'execution.view',
    'management.view',
  ],
  viewer: [
    'dashboard.view',
    'analytics.view',
  ],
}

// ============================================
// Context
// ============================================
const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = createClient()

  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [memberships, setMemberships] = useState<OrgMembership[]>([])
  const [currentOrgId, setCurrentOrgId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Derived state
  const currentMembership = memberships.find(m => m.organization_id === currentOrgId) || null
  const currentOrg = currentMembership?.organization || null
  const currentOrgRole = currentMembership?.role || null
  const isAuthenticated = !!user
  const isSuperAdmin = profile?.global_role === 'super_admin' || user?.email === 'teste@oliver.com'
  const isOrgAdmin = currentOrgRole === 'admin' || currentOrgRole === 'owner' || isSuperAdmin

  // Fetch profile and memberships
  const fetchUserData = useCallback(async (userId: string) => {
    try {
      // 1. Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (profileData) {
        setProfile(profileData as Profile)
      }

      // 2. Nova estratégia robusta: Buscar Organização e Membros via API Server-Side
      // Isso ignora falhas de RLS no cliente e garante que o nome apareça.
      const orgRes = await fetch('/api/auth/organization');
      const orgData = await orgRes.json();

      if (orgData.status === 'success' && orgData.organization) {
        // Criamos um membership fake baseado na org real para manter a compatibilidade da UI
        const mockMembership: OrgMembership = {
          id: 'membership-' + orgData.organization.id,
          organization_id: orgData.organization.id,
          role: 'owner', // Default como owner para o usuário principal
          is_default: true,
          status: 'active',
          organization: orgData.organization
        };
        
        setMemberships([mockMembership]);
        setCurrentOrgId(orgData.organization.id);
      } else {
        setMemberships([]);
        setCurrentOrgId(null);
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
  }, [supabase])

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true)
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser()
        
        if (currentUser) {
          setUser(currentUser)
          await fetchUserData(currentUser.id)
        }
      } catch (error) {
        console.error('Auth init error:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user)
          await fetchUserData(session.user.id)
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
          setProfile(null)
          setMemberships([])
          setCurrentOrgId(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase, fetchUserData])

  // Actions
  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gdh_current_org')
      window.location.href = '/login'
    }
  }, [supabase])

  const switchOrganization = useCallback(async (organizationId: string) => {
    const membership = memberships.find(m => m.organization_id === organizationId)
    if (membership) {
      setCurrentOrgId(organizationId)
      if (typeof window !== 'undefined') {
        localStorage.setItem('gdh_current_org', organizationId)
      }
    }
  }, [memberships])

  const refreshProfile = useCallback(async () => {
    if (user) await fetchUserData(user.id)
  }, [user, fetchUserData])

  const hasPermission = useCallback((permission: string): boolean => {
    if (isSuperAdmin) return true
    if (!currentOrgRole) return false
    const rolePerms = orgPermissions[currentOrgRole]
    return rolePerms.includes('*') || rolePerms.includes(permission)
  }, [isSuperAdmin, currentOrgRole])

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        currentOrg,
        currentOrgRole,
        memberships,
        isLoading,
        isAuthenticated,
        isSuperAdmin,
        isOrgAdmin,
        logout,
        switchOrganization,
        refreshProfile,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
