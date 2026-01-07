'use client'

// React Imports
import React from 'react'
import type { ReactNode } from 'react'

// Context Imports
import { useAuth } from '@/contexts/AuthContext'

interface RoleGuardProps {
    children: ReactNode
    requiredRoles: string[]
}

const RoleGuard = (props: RoleGuardProps) => {
    const { children, requiredRoles } = props
    const { user, loading } = useAuth()

    if (loading) {
        return null // Or a loading spinner
    }

    // If not logged in, or no roles array, deny access
    if (!user || !user.roles) {
        return null
    }

    // "OR" Logic: Pass if user has AT LEAST ONE of the required roles
    const hasRole = user.roles.some(role => requiredRoles.includes(role))

    if (hasRole) {
        return <>{children}</>
    }

    return null
}

export default RoleGuard
